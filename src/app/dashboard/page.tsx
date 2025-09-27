import ProgressDashboard from '@/components/ProgressDashboard';

export default function DashboardPage() {
  // For demo purposes, use a sample user ID
  // In a real app, this would come from authentication
  const sampleUserId = 'demo-user-123';

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      <div className="max-w-7xl mx-auto p-6">
        <header className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Progress Dashboard</h1>
          <p className="text-gray-600">Track your interview preparation progress and improvement over time</p>
        </header>
        <ProgressDashboard userId={sampleUserId} isVisible={true} />
      </div>
    </main>
  );
}