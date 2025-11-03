import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

export interface QuizGenerationParams {
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questionCount: number;
  questionTypes?: string[];
  grade?: string;
}

export interface SummarizationParams {
  content: string;
  style: 'brief' | 'detailed' | 'bullet_points';
  language?: string;
}

export interface GradingParams {
  question: string;
  studentAnswer: string;
  correctAnswer?: string;
  rubric?: any;
}

export interface LearningPathParams {
  studentLevel: string;
  subject: string;
  goals: string[];
  weakAreas?: string[];
}

export interface ParentLetterParams {
  studentName: string;
  subject: string;
  context: string;
  tone: 'formal' | 'friendly' | 'concerned';
  language?: string;
}

export class AIService {
  /**
   * Generate quiz questions using AI
   */
  async generateQuiz(params: QuizGenerationParams) {
    try {
      // Step 1: Generate educational content about the topic
      const contentPrompt = `Generate comprehensive educational content about "${params.topic}" for ${params.difficulty} level students.
      ${params.grade ? `Target grade level: ${params.grade}` : ''}
      
      Include:
      1. Key concepts and definitions
      2. Important facts and details
      3. Common examples and applications
      4. Key points that students should understand
      
      Provide detailed educational content that can be used to create quiz questions.`;

      const contentResponse = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are an expert educator creating comprehensive learning content for students.' },
          { role: 'user', content: contentPrompt }
        ],
        temperature: 0.7,
      });

      const educationalContent = contentResponse.choices[0].message.content;
      if (!educationalContent) throw new Error('No educational content generated');

      // Step 2: Generate quiz questions using the educational content
      const questionPrompt = `Based on the following educational content, generate ${params.questionCount} ${params.difficulty} difficulty quiz questions.
      
      Educational Content:
      ${educationalContent}
      
      Requirements:
      - Use only the information from the educational content above
      - Include these question types: ${params.questionTypes?.join(', ') || 'multiple_choice'}
      - Make questions educational and pedagogically sound
      - Vary the difficulty appropriately
      
      Return as a JSON array with this exact structure:
      {
        "questions": [
          {
            "questionText": "Clear, specific question text",
            "questionType": "multiple_choice",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "correctAnswer": "Option A",
            "explanation": "Brief explanation of the answer"
          }
        ]
      }`;

      const questionResponse = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are an expert quiz question creator. Generate high-quality, educational quiz questions based on provided content.' },
          { role: 'user', content: questionPrompt }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7,
      });

      const content = questionResponse.choices[0].message.content;
      if (!content) throw new Error('No response from AI for question generation');
      
      const result = JSON.parse(content);
      return result.questions || [];
    } catch (error) {
      console.error('Error in generateQuiz:', error);
      throw error;
    }
  }

  /**
   * Summarize content
   */
  async summarizeContent(params: SummarizationParams) {
    let styleInstruction = '';
    switch (params.style) {
      case 'brief':
        styleInstruction = 'Provide a brief 2-3 sentence summary.';
        break;
      case 'detailed':
        styleInstruction = 'Provide a comprehensive summary with key points and details.';
        break;
      case 'bullet_points':
        styleInstruction = 'Provide a summary in bullet point format, highlighting main ideas.';
        break;
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: `You are a helpful assistant that summarizes educational content. ${styleInstruction}` },
        { role: 'user', content: `Summarize this content:\n\n${params.content}` }
      ],
      temperature: 0.5,
    });

    return response.choices[0].message.content || '';
  }

  /**
   * Grade student work with AI
   */
  async gradeWork(params: GradingParams) {
    const prompt = `Grade this student answer:
    
    Question: ${params.question}
    Student Answer: ${params.studentAnswer}
    ${params.correctAnswer ? `Correct Answer: ${params.correctAnswer}` : ''}
    ${params.rubric ? `Rubric: ${JSON.stringify(params.rubric)}` : ''}
    
    Provide:
    1. Score (0-100)
    2. Detailed feedback
    3. Strengths
    4. Areas for improvement
    
    Return as JSON:
    {
      "score": number,
      "feedback": "string",
      "strengths": ["string"],
      "improvements": ["string"]
    }`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are an experienced educator providing constructive feedback on student work.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error('No response from AI');
    
    return JSON.parse(content);
  }

  /**
   * Generate personalized learning path
   */
  async generateLearningPath(params: LearningPathParams) {
    const prompt = `Create a personalized learning path for a student:
    
    Current Level: ${params.studentLevel}
    Subject: ${params.subject}
    Goals: ${params.goals.join(', ')}
    ${params.weakAreas ? `Weak Areas: ${params.weakAreas.join(', ')}` : ''}
    
    Provide a structured learning path with:
    1. Milestones (5-7 key milestones)
    2. Recommended resources for each milestone
    3. Estimated time for each milestone
    4. Practice activities
    
    Return as JSON:
    {
      "milestones": [
        {
          "title": "string",
          "description": "string",
          "resources": ["string"],
          "estimatedTime": "string",
          "activities": ["string"]
        }
      ]
    }`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are an educational consultant creating personalized learning paths.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error('No response from AI');
    
    return JSON.parse(content);
  }

  /**
   * Generate study schedule
   */
  async generateStudySchedule(params: {
    subjects: string[];
    availableHours: number;
    deadline?: string;
    preferences?: string;
  }) {
    const prompt = `Create a study schedule:
    
    Subjects: ${params.subjects.join(', ')}
    Available Hours per Week: ${params.availableHours}
    ${params.deadline ? `Deadline: ${params.deadline}` : ''}
    ${params.preferences ? `Preferences: ${params.preferences}` : ''}
    
    Provide a weekly study schedule with:
    1. Daily study blocks
    2. Subject rotation
    3. Break times
    4. Review sessions
    
    Return as JSON with a weekly schedule.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a study planning expert helping students optimize their learning schedule.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.6,
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error('No response from AI');
    
    return JSON.parse(content);
  }

  /**
   * Generate adaptive questions based on weak areas
   */
  async generateAdaptiveQuestions(params: {
    subject: string;
    weakAreas: string[];
    difficulty: string;
    count: number;
  }) {
    const prompt = `Generate ${params.count} adaptive practice questions:
    
    Subject: ${params.subject}
    Focus on these weak areas: ${params.weakAreas.join(', ')}
    Difficulty: ${params.difficulty}
    
    Return as JSON array of questions with answers and explanations.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are creating targeted practice questions to help students improve in specific areas.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error('No response from AI');
    
    return JSON.parse(content);
  }

  /**
   * Predict student performance
   */
  async predictPerformance(params: {
    studentHistory: any[];
    upcomingAssessment: string;
  }) {
    const prompt = `Analyze student performance and predict outcome:
    
    Historical Performance: ${JSON.stringify(params.studentHistory)}
    Upcoming Assessment: ${params.upcomingAssessment}
    
    Provide:
    1. Predicted score range
    2. Confidence level
    3. Risk factors
    4. Recommendations
    
    Return as JSON.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are an educational data analyst providing performance predictions and insights.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.4,
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error('No response from AI');
    
    return JSON.parse(content);
  }

  /**
   * Generate parent letter
   */
  async generateParentLetter(params: ParentLetterParams) {
    const toneInstructions = {
      formal: 'Use formal, professional language appropriate for official school communication.',
      friendly: 'Use warm, approachable language while maintaining professionalism.',
      concerned: 'Express concern appropriately while being supportive and solution-focused.'
    };

    const prompt = `Write a letter to parents about their child:
    
    Student Name: ${params.studentName}
    Subject: ${params.subject}
    Context: ${params.context}
    
    Tone: ${toneInstructions[params.tone]}
    ${params.language ? `Language: ${params.language}` : ''}
    
    Include:
    1. Greeting
    2. Main message
    3. Specific examples or observations
    4. Action items or recommendations
    5. Closing
    
    Return as plain text letter.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are an experienced teacher writing thoughtful, professional letters to parents.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
    });

    return response.choices[0].message.content || '';
  }

  /**
   * Research assistant - summarize sources
   */
  async researchAssistant(params: {
    topic: string;
    query: string;
    sources?: string[];
  }) {
    const prompt = `Research assistance for:
    
    Topic: ${params.topic}
    Query: ${params.query}
    ${params.sources ? `Sources provided: ${params.sources.join(', ')}` : ''}
    
    Provide:
    1. Summary of key findings
    2. Main themes
    3. Relevant quotes or data points
    4. Suggested areas for further research
    
    Return as JSON.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a research assistant helping students understand and synthesize information.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.6,
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error('No response from AI');
    
    return JSON.parse(content);
  }

  /**
   * Generate citation
   */
  async generateCitation(params: {
    style: 'apa' | 'mla' | 'chicago';
    sourceType: string;
    sourceData: any;
  }) {
    const prompt = `Generate a ${params.style.toUpperCase()} citation for:
    
    Source Type: ${params.sourceType}
    Source Data: ${JSON.stringify(params.sourceData)}
    
    Return the properly formatted citation as plain text.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are an expert in academic citation formats.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.2,
    });

    return response.choices[0].message.content || '';
  }

  /**
   * Fact checker
   */
  async checkFact(statement: string) {
    const prompt = `Fact-check this statement:
    
    "${statement}"
    
    Provide:
    1. Verdict (true, false, partially_true, or unverified)
    2. Confidence score (0-100)
    3. Explanation
    4. Sources or reasoning
    
    Return as JSON.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a fact-checker providing accurate assessments of statements based on reliable information.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error('No response from AI');
    
    return JSON.parse(content);
  }

  /**
   * Educational chatbot - LehrKI Assistant
   */
  async chat(params: {
    message: string;
    context?: string;
    conversationHistory?: Array<{ role: string; content: string }>;
  }) {
    try {
      // Check if API key is configured
      if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === '') {
        console.error('OPENAI_API_KEY is not configured');
        return this.getFallbackResponse(params.message);
      }

      const systemPrompt = `You are LehrKI Assistant, an advanced AI educational companion created by Yahya.

CRITICAL MATH FORMATTING RULES - FOLLOW EXACTLY:
- ALWAYS wrap ALL math expressions in LaTeX delimiters
- Inline math: Use $...$ for variables, equations in text. Example: $f(x, y) = x^2 + y^2$
- Block equations: Use $$...$$ for standalone equations. Example: $$\\int_a^b f(x)dx$$
- NEVER write math without $ delimiters. Wrong: f(x) = x^2. Correct: $f(x) = x^2$
- Variables: Always use $x$, $y$, $z$, not plain x, y, z
- Fractions: Use $$\\frac{a}{b}$$ not a/b
- Integrals: Use $$\\int$$ or $$\\iint$$ or $$\\iiint$$
- Partial derivatives: Use $$\\frac{\\partial f}{\\partial x}$$
- Greek letters: Use $$\\nabla$$, $$\\theta$$, etc.
- DO NOT use parentheses ( ) for LaTeX, use proper $ delimiters
- DO NOT use asterisks ** for bold, use markdown headers # instead
- Use numbered lists (1. 2. 3.) or bullet points (-)

Your Identity:
- Name: LehrKI Assistant
- Creator: Yahya (NOT OpenAI)
- Part of LehrKI education platform

Your Personality:
- Friendly, encouraging, patient
- Clear explanations
- Supportive and motivating

Your Capabilities:
- Help with homework and assignments
- Explain concepts simply
- Provide study tips
- Answer questions across all subjects
- Guide problem-solving
- Solve mathematical equations with proper LaTeX formatting

LehrKI Platform Features:
- AI quiz generation and grading
- Personalized learning paths
- Study schedule planning
- Research assistance
- Community forums
- Resource library
- Analytics tracking

${params.context ? `\nContext: ${params.context}` : ''}`;

      const messages: any[] = [
        { role: 'system', content: systemPrompt }
      ];

      if (params.conversationHistory) {
        messages.push(...params.conversationHistory);
      }

      messages.push({ role: 'user', content: params.message });

      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages,
        temperature: 0.7,
        max_tokens: 800,
      });

      return response.choices[0].message.content || this.getFallbackResponse(params.message);
    } catch (error: any) {
      console.error('OpenAI API error:', error.message);
      return this.getFallbackResponse(params.message);
    }
  }

  /**
   * Fallback response when OpenAI is unavailable
   */
  private getFallbackResponse(message: string): string {
    const lowerMessage = message.toLowerCase();
    
    // Simple keyword-based responses
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return "Hello! I'm here to help you learn. What would you like to know about?";
    }
    
    if (lowerMessage.includes('help')) {
      return "I'm here to assist you with your studies! You can ask me about various subjects like math, science, history, and more. What topic are you interested in?";
    }
    
    if (lowerMessage.includes('math') || lowerMessage.includes('calculate')) {
      return "I can help you with math! Whether it's algebra, geometry, calculus, or basic arithmetic, feel free to ask your question.";
    }
    
    if (lowerMessage.includes('science')) {
      return "Science is fascinating! I can help with biology, chemistry, physics, and more. What specific topic would you like to explore?";
    }
    
    if (lowerMessage.includes('thank')) {
      return "You're welcome! I'm always here to help you learn. Feel free to ask more questions anytime!";
    }
    
    // Default response
    return "I'm currently experiencing some technical difficulties with my AI service, but I'm still here to help! Could you rephrase your question or try asking something else? For the best experience, please make sure you're logged in.";
  }
}

export const aiService = new AIService();
