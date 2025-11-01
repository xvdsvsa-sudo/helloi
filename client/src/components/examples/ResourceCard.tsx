import { ResourceCard } from '../ResourceCard';

export default function ResourceCardExample() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-6">
      <ResourceCard
        title="Introduction to Calculus Notes"
        type="document"
        subject="Mathematics"
        grade="Grade 12"
        downloads={234}
        uploadedBy="Dr. Johnson"
        isPublic={true}
      />
      <ResourceCard
        title="Photosynthesis Explained"
        type="video"
        subject="Biology"
        grade="Grade 10"
        downloads={567}
        uploadedBy="Prof. Smith"
        isPublic={true}
      />
      <ResourceCard
        title="Interactive Periodic Table"
        type="link"
        subject="Chemistry"
        grade="Grade 11"
        downloads={123}
        uploadedBy="Ms. Davis"
        isPublic={false}
      />
      <ResourceCard
        title="World War 2 Timeline"
        type="document"
        subject="History"
        grade="Grade 9"
        downloads={89}
        uploadedBy="Mr. Brown"
        isPublic={true}
      />
    </div>
  );
}
