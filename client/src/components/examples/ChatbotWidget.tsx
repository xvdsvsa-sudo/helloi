import { ChatbotWidget } from '../ChatbotWidget';

export default function ChatbotWidgetExample() {
  return (
    <div className="h-screen">
      <div className="container p-6">
        <p className="text-muted-foreground">
          The AI chatbot widget appears in the bottom-right corner. Click to interact!
        </p>
      </div>
      <ChatbotWidget />
    </div>
  );
}
