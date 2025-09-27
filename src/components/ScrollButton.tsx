'use client';

import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';

interface ScrollButtonProps {
  targetId: string;
  children: React.ReactNode;
}

export default function ScrollButton({ targetId, children }: ScrollButtonProps) {
  const handleClick = () => {
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <Button size="lg" variant="outline" onClick={handleClick}>
      <MessageSquare className="h-5 w-5 mr-2" />
      {children}
    </Button>
  );
}