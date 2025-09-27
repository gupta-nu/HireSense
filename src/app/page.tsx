import InterviewSimulator from '@/components/InterviewSimulator';
import ScrollButton from '@/components/ScrollButton';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building, MessageSquare, BarChart3, Target } from 'lucide-react';

export default function Home() {
  // For demo purposes, use a sample user ID
  // In a real app, this would come from authentication
  const sampleUserId = 'demo-user-123';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">HireSense</h1>
            <nav className="flex gap-4">
              <Link href="/research">
                <Button variant="outline" className="flex items-center gap-2">
                  <Building className="h-4 w-4" />
                  Company Research
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Progress Dashboard
                </Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            AI-Powered Interview Practice Platform
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Practice with realistic interview scenarios, get personalized feedback, 
            and research companies to ace your next interview.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Interview Practice
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Practice with AI-powered interview questions, record your responses, 
                and get detailed feedback on your performance.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Company Research
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Get tailored interview preparation based on specific companies 
                and positions, including culture, values, and common questions.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Progress Tracking
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Track your interview performance over time with detailed analytics 
                and personalized improvement recommendations.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="flex justify-center gap-4 mb-8">
          <Link href="/research">
            <Button size="lg" className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Research a Company
            </Button>
          </Link>
          <ScrollButton targetId="interview-simulator">
            Start Practice Session
          </ScrollButton>
        </div>
      </div>

      {/* Interview Simulator */}
      <div id="interview-simulator" className="py-8">
        <InterviewSimulator userId={sampleUserId} />
      </div>
    </div>
  );
}
