
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';

const SUPPORT_EMAIL = 'agri-support@gov.in';

export function ContactSupport() {
  const handleContactClick = () => {
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=Agricultural Query`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Icons.mail className="text-primary" /> Contact Support
        </CardTitle>
        <CardDescription>
          Have questions? Contact the government agricultural mail service for expert advice.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className='flex-1'>
            <p className="text-sm text-muted-foreground">
              For any queries, click the button to send an email to our experts.
            </p>
            <p className='text-sm font-medium mt-1'>{SUPPORT_EMAIL}</p>
          </div>
          <Button onClick={handleContactClick}>
             <Icons.mail className="mr-2 h-4 w-4" /> Email Support
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
