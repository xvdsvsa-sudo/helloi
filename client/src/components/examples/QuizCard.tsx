import { QuizCard } from '../QuizCard';

export default function QuizCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
      <QuizCard
        title="Introduction to Physics"
        subject="Physics - Chapter 3"
        questionCount={15}
        timeLimit={30}
        dueDate="Dec 15"
        status="not-started"
        difficulty="Medium"
      />
      <QuizCard
        title="World History Quiz"
        subject="History - WWI & WWII"
        questionCount={20}
        timeLimit={45}
        dueDate="Dec 12"
        status="in-progress"
        difficulty="Hard"
      />
      <QuizCard
        title="Basic Algebra"
        subject="Mathematics"
        questionCount={10}
        timeLimit={20}
        status="completed"
        score={94}
        difficulty="Easy"
      />
    </div>
  );
}
