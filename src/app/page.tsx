import InterviewSimulator from '@/components/InterviewSimulator';

export default function Home() {
  // For demo purposes, use a sample user ID
  // In a real app, this would come from authentication
  const sampleUserId = 'demo-user-123';

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <InterviewSimulator userId={sampleUserId} />
    </div>
  );
}
