import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderOpen, Upload, ArrowRight } from "lucide-react";
import { APP_TITLE, getLoginUrl } from "@/const";
import { Link } from "wouter";

export default function Home() {
  const { user, loading } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Hero Section */}
          <div className="text-center space-y-4">
            <h1 className="text-5xl font-bold text-blue-900 tracking-tight">
              {APP_TITLE}
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Upload photos directly to Google Drive subfolders with unique upload links.
              Perfect for site visits, events, and team collaboration.
            </p>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-2 hover:border-blue-300 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <FolderOpen className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle className="text-2xl">Manage Folders</CardTitle>
                <CardDescription className="text-base">
                  Scan Google Drive for new site visit folders and generate unique upload links for each subfolder
                </CardDescription>
              </CardHeader>
              <CardContent>
                {user ? (
                  <Link href="/dashboard">
                    <Button className="w-full" size="lg">
                      Go to Dashboard
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                ) : (
                  <Button asChild className="w-full" size="lg">
                    <a href={getLoginUrl()}>Log In to Manage</a>
                  </Button>
                )}
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-purple-300 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <Upload className="w-6 h-6 text-purple-600" />
                </div>
                <CardTitle className="text-2xl">Upload Photos</CardTitle>
                <CardDescription className="text-base">
                  Use your unique upload link to send up to 200 photos at once directly to the correct Drive folder
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Upload links look like:
                  <br />
                  <code className="text-xs bg-gray-100 px-2 py-1 rounded mt-1 inline-block">
                    /upload?folder=abc123xyz
                  </code>
                </p>
                <Button variant="outline" className="w-full" size="lg" disabled>
                  Requires Upload Link
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Features List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Key Features</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Automatic File Naming</p>
                    <p className="text-sm text-muted-foreground">
                      Files are renamed to YYYYMMDD_SiteName_###.jpg format
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Bulk Upload Support</p>
                    <p className="text-sm text-muted-foreground">
                      Upload up to 200 images at once with progress tracking
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Mobile Optimized</p>
                    <p className="text-sm text-muted-foreground">
                      Works seamlessly on iPhone Safari and other mobile browsers
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Direct to Drive</p>
                    <p className="text-sm text-muted-foreground">
                      Photos go straight to the correct Google Drive subfolder
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
