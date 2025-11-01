import { AIToolPanel } from '../AIToolPanel';

export default function AIToolPanelExample() {
  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <AIToolPanel
        title="Quiz Generator"
        description="Generate quiz questions based on any topic using AI"
        inputPlaceholder="Enter a topic (e.g., 'World War 2', 'Photosynthesis', 'Algebra basics')..."
        options={[
          {
            label: 'Difficulty',
            key: 'difficulty',
            values: ['Easy', 'Medium', 'Hard'],
          },
          {
            label: 'Number of Questions',
            key: 'count',
            values: ['5', '10', '15', '20'],
          },
        ]}
        tokenCost={25}
      />

      <AIToolPanel
        title="Content Summarizer"
        description="Summarize educational content in different formats"
        inputPlaceholder="Paste the text you want to summarize..."
        options={[
          {
            label: 'Summary Type',
            key: 'type',
            values: ['Brief', 'Detailed', 'Bullet Points'],
          },
        ]}
        tokenCost={15}
      />
    </div>
  );
}
