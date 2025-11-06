import { useState } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, FolderOpen, Link as LinkIcon, RefreshCw, Copy, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { getLoginUrl } from '@/const';

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const [parentFolderId, setParentFolderId] = useState('');
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const { data: folders, isLoading, refetch } = trpc.folders.list.useQuery();
  const scanMutation = trpc.folders.scan.useMutation({
    onSuccess: (data) => {
      toast.success(`Found ${data.newFoldersCount} new folders`);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to scan folders');
    },
  });

  const handleScan = () => {
    if (!parentFolderId.trim()) {
      toast.error('Please enter a parent folder ID');
      return;
    }
    scanMutation.mutate({ parentFolderId: parentFolderId.trim() });
  };

  const copyUploadLink = (token: string) => {
    const uploadUrl = `${window.location.origin}/upload?folder=${token}`;
    navigator.clipboard.writeText(uploadUrl);
    setCopiedToken(token);
    toast.success('Upload link copied to clipboard');
    setTimeout(() => setCopiedToken(null), 2000);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>Please log in to access the dashboard</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <a href={getLoginUrl()}>Log In</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-blue-900">
              Google Drive Upload Manager
            </CardTitle>
            <CardDescription className="text-lg">
              Manage site visit folders and generate upload links
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Scan for New Folders</CardTitle>
            <CardDescription>
              Enter your Google Drive parent folder ID to scan for new site visit folders
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="folderId">Parent Folder ID</Label>
              <div className="flex gap-2">
                <Input
                  id="folderId"
                  value={parentFolderId}
                  onChange={(e) => setParentFolderId(e.target.value)}
                  placeholder="Enter Google Drive folder ID"
                  disabled={scanMutation.isPending}
                />
                <Button
                  onClick={handleScan}
                  disabled={scanMutation.isPending || !parentFolderId.trim()}
                >
                  {scanMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Scanning...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Scan
                    </>
                  )}
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                The folder ID can be found in the Google Drive URL: drive.google.com/drive/folders/[FOLDER_ID]
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Site Visits</CardTitle>
            <CardDescription>
              {folders?.length || 0} site visit folders with upload links
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : folders && folders.length > 0 ? (
              <div className="space-y-4">
                {folders.map((siteVisit) => (
                  <Card key={siteVisit.id} className="border-2">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-xl">
                        <FolderOpen className="w-5 h-5 text-blue-600" />
                        {siteVisit.folderName}
                      </CardTitle>
                      <CardDescription>
                        Created: {new Date(siteVisit.createdAt).toLocaleDateString()}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {siteVisit.uploadFolders && siteVisit.uploadFolders.length > 0 ? (
                        <div className="space-y-2">
                          <p className="font-medium text-sm text-muted-foreground mb-2">
                            Upload Folders ({siteVisit.uploadFolders.length}):
                          </p>
                          {siteVisit.uploadFolders.map((uploadFolder) => (
                            <div
                              key={uploadFolder.id}
                              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                            >
                              <div className="flex-1">
                                <p className="font-medium">{uploadFolder.folderName}</p>
                                <p className="text-sm text-muted-foreground font-mono">
                                  Token: {uploadFolder.uploadToken}
                                </p>
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => copyUploadLink(uploadFolder.uploadToken)}
                              >
                                {copiedToken === uploadFolder.uploadToken ? (
                                  <>
                                    <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
                                    Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-4 h-4 mr-2" />
                                    Copy Link
                                  </>
                                )}
                              </Button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">No upload folders found</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FolderOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No site visit folders found. Scan for folders to get started.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
