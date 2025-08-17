import React from 'react';
import { useAppStore } from '@/stores/app-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatRelativeTime } from '@/lib/utils';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

export function ApprovalsView() {
  const { approvals } = useAppStore();

  const handleApprove = async (approvalId: string) => {
    // TODO: Implement approval API call
    console.log('Approve:', approvalId);
  };

  const handleReject = async (approvalId: string) => {
    // TODO: Implement rejection API call
    console.log('Reject:', approvalId);
  };

  if (approvals.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold">No pending approvals</h3>
          <p className="text-muted-foreground">
            All good! No actions require your approval right now.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Pending Approvals</h1>
        <p className="text-muted-foreground">
          {approvals.length} {approvals.length === 1 ? 'approval' : 'approvals'} waiting for your review
        </p>
      </div>

      <div className="space-y-4">
        {approvals.map((approval) => (
          <Card key={approval.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <Clock className="h-5 w-5 text-orange-500" />
                    <span>{approval.stepTitle}</span>
                  </CardTitle>
                  <div className="flex items-center space-x-2 mt-2">
                    <Badge variant="outline">{approval.runName}</Badge>
                    <span className="text-sm text-muted-foreground">
                      {formatRelativeTime(approval.requestedAt)}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleReject(approval.id)}
                    className="text-red-600 hover:text-red-700 hover:border-red-300"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleApprove(approval.id)}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Approve
                  </Button>
                </div>
              </div>
            </CardHeader>
            {approval.meta && (
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  <pre className="whitespace-pre-wrap font-mono text-xs bg-muted p-3 rounded">
                    {JSON.stringify(approval.meta, null, 2)}
                  </pre>
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
