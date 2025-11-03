import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { RefreshCw, Shield } from 'lucide-react';

interface CaptchaProps {
  onVerify: (isValid: boolean) => void;
  type?: 'math' | 'text';
}

export function Captcha({ onVerify, type = 'math' }: CaptchaProps) {
  const [captchaValue, setCaptchaValue] = useState('');
  const [userInput, setUserInput] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generateMathCaptcha = () => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    const operators = ['+', '-', '*'];
    const operator = operators[Math.floor(Math.random() * operators.length)];
    
    let result: number;
    let question: string;
    
    switch (operator) {
      case '+':
        result = num1 + num2;
        question = `${num1} + ${num2}`;
        break;
      case '-':
        result = num1 - num2;
        question = `${num1} - ${num2}`;
        break;
      case '*':
        result = num1 * num2;
        question = `${num1} × ${num2}`;
        break;
      default:
        result = num1 + num2;
        question = `${num1} + ${num2}`;
    }
    
    return { question, answer: result.toString() };
  };

  const generateTextCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed confusing chars
    let text = '';
    for (let i = 0; i < 6; i++) {
      text += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return { question: text, answer: text };
  };

  const generateCaptcha = () => {
    const captcha = type === 'math' ? generateMathCaptcha() : generateTextCaptcha();
    setCaptchaValue(captcha.answer);
    setUserInput('');
    setIsVerified(false);
    onVerify(false);
    
    if (type === 'text') {
      drawCaptcha(captcha.question);
    }
    
    return captcha.question;
  };

  const drawCaptcha = (text: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Background with gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#f0f0f0');
    gradient.addColorStop(1, '#e0e0e0');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add noise lines
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = `rgba(${Math.random() * 255}, ${Math.random() * 255}, ${Math.random() * 255}, 0.3)`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }
    
    // Draw text with random rotation and position
    ctx.font = 'bold 32px Arial';
    ctx.textBaseline = 'middle';
    
    const charWidth = canvas.width / text.length;
    for (let i = 0; i < text.length; i++) {
      ctx.save();
      
      // Random position and rotation
      const x = charWidth * i + charWidth / 2;
      const y = canvas.height / 2 + (Math.random() - 0.5) * 10;
      const rotation = (Math.random() - 0.5) * 0.4;
      
      ctx.translate(x, y);
      ctx.rotate(rotation);
      
      // Random color
      ctx.fillStyle = `rgb(${Math.random() * 100}, ${Math.random() * 100}, ${Math.random() * 100})`;
      ctx.fillText(text[i], 0, 0);
      
      ctx.restore();
    }
    
    // Add noise dots
    for (let i = 0; i < 50; i++) {
      ctx.fillStyle = `rgba(${Math.random() * 255}, ${Math.random() * 255}, ${Math.random() * 255}, 0.3)`;
      ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
    }
  };

  const [question, setQuestion] = useState('');

  useEffect(() => {
    const newQuestion = generateCaptcha();
    setQuestion(newQuestion);
  }, [type]);

  const handleVerify = () => {
    const isValid = userInput.trim().toUpperCase() === captchaValue.toUpperCase();
    setIsVerified(isValid);
    onVerify(isValid);
    
    if (!isValid) {
      // Regenerate on failure
      setTimeout(() => {
        const newQuestion = generateCaptcha();
        setQuestion(newQuestion);
      }, 1000);
    }
  };

  const handleRefresh = () => {
    const newQuestion = generateCaptcha();
    setQuestion(newQuestion);
  };

  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-center gap-2 mb-2">
        <Shield className="h-4 w-4 text-primary" />
        <Label className="text-sm font-semibold">Security Verification</Label>
      </div>
      
      {type === 'math' ? (
        <div className="bg-muted rounded-lg p-4 text-center">
          <p className="text-sm text-muted-foreground mb-2">Solve this math problem:</p>
          <p className="text-2xl font-bold">{question} = ?</p>
        </div>
      ) : (
        <div className="space-y-2">
          <canvas
            ref={canvasRef}
            width={240}
            height={80}
            className="border rounded-lg w-full"
          />
          <p className="text-xs text-muted-foreground text-center">
            Enter the characters shown above
          </p>
        </div>
      )}
      
      <div className="flex gap-2">
        <div className="flex-1">
          <Input
            type="text"
            placeholder={type === 'math' ? 'Enter answer' : 'Enter captcha'}
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleVerify()}
            className={isVerified ? 'border-green-500' : ''}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleRefresh}
          title="Refresh captcha"
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={handleVerify}
          disabled={!userInput.trim()}
          className="min-w-[80px]"
        >
          Verify
        </Button>
      </div>
      
      {isVerified && (
        <p className="text-sm text-green-500 flex items-center gap-1">
          <Shield className="h-4 w-4" />
          Verified successfully!
        </p>
      )}
      
      {isVerified === false && userInput && (
        <p className="text-sm text-destructive">
          Incorrect. Please try again.
        </p>
      )}
    </Card>
  );
}
