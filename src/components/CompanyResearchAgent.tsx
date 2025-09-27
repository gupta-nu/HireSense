'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Loader2, Building, Briefcase, Target, Users, TrendingUp, MessageSquare } from 'lucide-react';

interface CompanyResearchData {
  company: {
    name: string;
    industry: string;
    size: string;
    culture: string[];
    values: string[];
    recentNews: string[];
    techStack?: string[];
  };
  position: {
    title: string;
    level: string;
    keyRequirements: string[];
    responsibilities: string[];
    desiredSkills: string[];
  };
  interviewProcess: {
    rounds: string[];
    avgDuration: string;
    focusAreas: string[];
  };
  questions: {
    behavioral: string[];
    technical: string[];
    companySpecific: string[];
    situational: string[];
  };
  preparationTips: {
    researchAreas: string[];
    keyTopics: string[];
    commonPitfalls: string[];
    successFactors: string[];
  };
}

export default function CompanyResearchAgent() {
  const [companyName, setCompanyName] = useState('');
  const [positionTitle, setPositionTitle] = useState('');
  const [isResearching, setIsResearching] = useState(false);
  const [researchData, setResearchData] = useState<CompanyResearchData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleResearch = async () => {
    if (!companyName.trim() || !positionTitle.trim()) {
      setError('Please provide both company name and position title');
      return;
    }

    setIsResearching(true);
    setError(null);

    try {
      const response = await fetch('/api/research/company', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          company: companyName.trim(),
          position: positionTitle.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to research company and position');
      }

      const data: CompanyResearchData = await response.json();
      setResearchData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during research');
    } finally {
      setIsResearching(false);
    }
  };

  const handleStartCustomPractice = async () => {
    if (!researchData) return;

    // Store research data for interview simulator
    localStorage.setItem('customInterviewData', JSON.stringify({
      companyName: researchData.company.name,
      positionTitle: researchData.position.title,
      customQuestions: [
        ...researchData.questions.behavioral,
        ...researchData.questions.technical,
        ...researchData.questions.companySpecific,
        ...researchData.questions.situational,
      ],
      focusAreas: researchData.interviewProcess.focusAreas,
      preparationContext: {
        culture: researchData.company.culture,
        values: researchData.company.values,
        keyRequirements: researchData.position.keyRequirements,
      }
    }));

    // Navigate to interview simulator with custom mode
    window.location.href = '/practice?mode=custom';
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-6 w-6" />
            Company Research Agent
          </CardTitle>
          <p className="text-muted-foreground">
            Get tailored interview preparation based on specific companies and positions
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="company" className="block text-sm font-medium mb-2">
                Company Name
              </label>
              <Input
                id="company"
                placeholder="e.g., Google, Apple, Microsoft"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                disabled={isResearching}
              />
            </div>
            <div>
              <label htmlFor="position" className="block text-sm font-medium mb-2">
                Position Title
              </label>
              <Input
                id="position"
                placeholder="e.g., Software Engineer, Product Manager"
                value={positionTitle}
                onChange={(e) => setPositionTitle(e.target.value)}
                disabled={isResearching}
              />
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <Button 
            onClick={handleResearch} 
            disabled={isResearching || !companyName.trim() || !positionTitle.trim()}
            className="w-full"
          >
            {isResearching ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Researching...
              </>
            ) : (
              <>
                <Target className="mr-2 h-4 w-4" />
                Research Company & Position
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {researchData && (
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="questions">Questions</TabsTrigger>
            <TabsTrigger value="process">Interview Process</TabsTrigger>
            <TabsTrigger value="preparation">Preparation</TabsTrigger>
            <TabsTrigger value="practice">Practice</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="h-5 w-5" />
                    Company Profile
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold">{researchData.company.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {researchData.company.industry} • {researchData.company.size}
                    </p>
                  </div>
                  
                  <div>
                    <h5 className="font-medium mb-2">Company Values</h5>
                    <div className="flex flex-wrap gap-2">
                      {researchData.company.values.map((value, index) => (
                        <Badge key={index} variant="secondary">{value}</Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium mb-2">Culture Highlights</h5>
                    <ul className="text-sm space-y-1">
                      {researchData.company.culture.map((item, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-green-500 mt-1">•</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {researchData.company.techStack && (
                    <div>
                      <h5 className="font-medium mb-2">Tech Stack</h5>
                      <div className="flex flex-wrap gap-2">
                        {researchData.company.techStack.map((tech, index) => (
                          <Badge key={index} variant="outline">{tech}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Briefcase className="h-5 w-5" />
                    Position Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold">{researchData.position.title}</h4>
                    <p className="text-sm text-muted-foreground">{researchData.position.level}</p>
                  </div>

                  <div>
                    <h5 className="font-medium mb-2">Key Requirements</h5>
                    <ul className="text-sm space-y-1">
                      {researchData.position.keyRequirements.map((req, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-blue-500 mt-1">•</span>
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h5 className="font-medium mb-2">Desired Skills</h5>
                    <div className="flex flex-wrap gap-2">
                      {researchData.position.desiredSkills.map((skill, index) => (
                        <Badge key={index} variant="secondary">{skill}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Recent Company News
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {researchData.company.recentNews.map((news, index) => (
                    <li key={index} className="text-sm flex items-start gap-2">
                      <span className="text-orange-500 mt-1">•</span>
                      {news}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="questions" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Behavioral Questions</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {researchData.questions.behavioral.map((question, index) => (
                      <li key={index} className="text-sm p-3 bg-blue-50 rounded-md">
                        {question}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Technical Questions</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {researchData.questions.technical.map((question, index) => (
                      <li key={index} className="text-sm p-3 bg-green-50 rounded-md">
                        {question}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Company-Specific Questions</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {researchData.questions.companySpecific.map((question, index) => (
                      <li key={index} className="text-sm p-3 bg-purple-50 rounded-md">
                        {question}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Situational Questions</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {researchData.questions.situational.map((question, index) => (
                      <li key={index} className="text-sm p-3 bg-orange-50 rounded-md">
                        {question}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="process" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Interview Process Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h5 className="font-medium mb-2">Interview Rounds</h5>
                  <div className="space-y-2">
                    {researchData.interviewProcess.rounds.map((round, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-md">
                        <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </div>
                        <span className="text-sm">{round}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h5 className="font-medium mb-2">Average Duration</h5>
                  <p className="text-sm text-muted-foreground">{researchData.interviewProcess.avgDuration}</p>
                </div>

                <div>
                  <h5 className="font-medium mb-2">Focus Areas</h5>
                  <div className="flex flex-wrap gap-2">
                    {researchData.interviewProcess.focusAreas.map((area, index) => (
                      <Badge key={index} variant="outline">{area}</Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="preparation" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Research Areas</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {researchData.preparationTips.researchAreas.map((area, index) => (
                      <li key={index} className="text-sm flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        {area}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Key Topics to Study</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {researchData.preparationTips.keyTopics.map((topic, index) => (
                      <li key={index} className="text-sm flex items-start gap-2">
                        <span className="text-blue-500 mt-1">📚</span>
                        {topic}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Common Pitfalls</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {researchData.preparationTips.commonPitfalls.map((pitfall, index) => (
                      <li key={index} className="text-sm flex items-start gap-2">
                        <span className="text-red-500 mt-1">⚠</span>
                        {pitfall}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Success Factors</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {researchData.preparationTips.successFactors.map((factor, index) => (
                      <li key={index} className="text-sm flex items-start gap-2">
                        <span className="text-green-500 mt-1">🎯</span>
                        {factor}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="practice" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Start Custom Practice Session
                </CardTitle>
                <p className="text-muted-foreground">
                  Practice with questions tailored specifically for {researchData.company.name} - {researchData.position.title}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-md space-y-2">
                  <h5 className="font-medium">This practice session will include:</h5>
                  <ul className="text-sm space-y-1">
                    <li>• {researchData.questions.behavioral.length} behavioral questions</li>
                    <li>• {researchData.questions.technical.length} technical questions</li>
                    <li>• {researchData.questions.companySpecific.length} company-specific questions</li>
                    <li>• {researchData.questions.situational.length} situational questions</li>
                    <li>• Real-time feedback based on {researchData.company.name}'s culture and values</li>
                  </ul>
                </div>

                <Button onClick={handleStartCustomPractice} className="w-full" size="lg">
                  <MessageSquare className="mr-2 h-5 w-5" />
                  Start Custom Practice Session
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
