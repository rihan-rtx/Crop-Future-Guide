
'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Leaf, Upload, Loader2, CheckCircle, AlertTriangle, Lightbulb, BadgeCheck, X, List, AlertCircle, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { LanguageSwitcher } from '@/components/language-switcher';
import { useLanguage } from '@/hooks/use-language';
import { analyzeCropQuality } from '@/ai/flows/analyze-crop-quality-flow';
import type { AnalyzeCropQualityOutput } from '@/ai/schemas/analyze-crop-quality-schemas';
import { useToast } from '@/hooks/use-toast';
import { AnimatePresence, motion } from 'framer-motion';
import Image from 'next/image';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

export default function QualityPage() {
  const { t } = useLanguage();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageData, setImageData] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeCropQualityOutput | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit
        toast({
          variant: 'destructive',
          title: t('ic_error_title'),
          description: t('ic_error_file_size'),
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUri = reader.result as string;
        setImagePreview(URL.createObjectURL(file));
        setImageData(dataUri);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyzeClick = async () => {
    if (!imageData) {
       toast({
        variant: 'destructive',
        title: t('ic_error_title'),
        description: t('ic_error_no_image'),
      });
      return;
    }
    setIsLoading(true);
    setResult(null);
    try {
      const output = await analyzeCropQuality({ photoDataUri: imageData });
      setResult(output);
    } catch (error) {
      console.error("Analysis failed:", error);
      toast({
        variant: "destructive",
        title: t('cpp_error_title'),
        description: t('cq_error_api'),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isCropDetected = result && result.qualityScore > 0;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
       <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto flex items-center justify-between p-4 lg:px-8">
          <div className="flex lg:flex-1">
            <Link href="/" className="-m-1.5 p-1.5 flex items-center gap-2">
              <div className="bg-primary p-2 rounded-md">
                <Leaf className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <span className="text-xl font-bold text-gray-900">{t('title')}</span>
                <p className="text-sm text-gray-600">{t('subtitle')}</p>
              </div>
            </Link>
          </div>
          <div className="hidden lg:flex lg:gap-x-12">
            <Link href="/" className="text-sm font-semibold leading-6 text-gray-900">{t('dashboard')}</Link>
            <Link href="/analytics" className="text-sm font-semibold leading-6 text-gray-900">{t('analytics')}</Link>
            <a href="https://whatsapp.com/channel/0029Van3ZFSBFLgWzBoJof27" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold leading-6 text-gray-900">{t('community')}</a>
            <Link href="/identify" className="text-sm font-semibold leading-6 text-gray-900">{t('identify_crop')}</Link>
            <Link href="/quality" className="text-sm font-semibold leading-6 text-gray-900">{t('crop_quality')}</Link>
            <Link href="/suggestions" className="text-sm font-semibold leading-6 text-gray-900">{t('suggestions')}</Link>
          </div>
          <div className="flex lg:flex-1 lg:justify-end items-center gap-4">
             <LanguageSwitcher />
          </div>
        </div>
      </header>
      
      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl">{t('cq_title')}</CardTitle>
            <CardDescription>{t('cq_description')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div 
              className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/png, image/jpeg"
              />
              {imagePreview ? (
                <Image src={imagePreview} alt="Uploaded crop" width={200} height={200} className="mx-auto rounded-md" />
              ) : (
                <div className="flex flex-col items-center gap-2 text-gray-500">
                  <Upload className="h-10 w-10" />
                  <span>{t('ic_upload_prompt')}</span>
                  <p className="text-xs">{t('ic_upload_specs')}</p>
                </div>
              )}
            </div>

            <Button onClick={handleAnalyzeClick} className="w-full mt-6" disabled={isLoading || !imageData}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('cq_analyzing_button')}
                </>
              ) : (
                t('cq_analyze_button')
              )}
            </Button>
            
            <AnimatePresence>
              {result && (
                <motion.div 
                  className="mt-8 pt-6 border-t"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <h3 className="text-lg font-semibold text-center mb-4">{t('cq_results_title')}</h3>
                  {isCropDetected ? (
                    <div className="space-y-4">
                      <Card>
                          <CardHeader className="flex flex-row items-center justify-between pb-2">
                              <CardTitle className="text-sm font-medium">{t('cq_quality_score')}</CardTitle>
                              <BadgeCheck className="h-4 w-4 text-muted-foreground" />
                          </CardHeader>
                          <CardContent>
                              <div className="text-2xl font-bold text-primary">{result.qualityScore}%</div>
                              <Progress value={result.qualityScore} className="h-2 mt-2" />
                          </CardContent>
                      </Card>
                      
                      <Card>
                          <CardHeader className="flex flex-row items-center gap-2 pb-2">
                              {result.isHealthy ? <CheckCircle className="h-4 w-4 text-green-500" /> : <AlertTriangle className="h-4 w-4 text-yellow-500" />}
                              <CardTitle className="text-sm font-medium">{t('cq_health_status')}</CardTitle>
                          </CardHeader>
                          <CardContent>
                              <Badge variant={result.isHealthy ? 'default' : 'destructive'} className={result.isHealthy ? `bg-green-500` : ''}>
                                  {result.isHealthy ? t('cq_healthy') : t('cq_issues_detected')}
                              </Badge>
                          </CardContent>
                      </Card>

                      {result.detectedIssues && result.detectedIssues.length > 0 && (
                          <Card>
                              <CardHeader className="flex flex-row items-center gap-2 pb-2">
                                  <List className="h-4 w-4 text-muted-foreground" />
                                  <CardTitle className="text-sm font-medium">{t('cq_detected_issues')}</CardTitle>
                              </CardHeader>
                              <CardContent>
                                  <ul className="list-disc pl-5 space-y-1">
                                      {result.detectedIssues.map((issue, i) => <li key={i}>{issue}</li>)}
                                  </ul>
                              </CardContent>
                          </Card>
                      )}
                      
                      <Card className="bg-accent/50">
                          <CardHeader className="flex flex-row items-center gap-2 pb-2">
                              <Lightbulb className="h-4 w-4 text-muted-foreground" />
                              <CardTitle className="text-sm font-medium">{t('cq_recommendations')}</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p>{result.recommendations}</p>
                          </CardContent>
                      </Card>

                      {result.fertilizerRecommendation && result.fertilizerRecommendation.name && (
                        <Card className="bg-blue-50 border-blue-200">
                          <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                              <ShoppingBag className="h-5 w-5 text-blue-600"/>
                              {t('cq_fertilizer_title')}
                            </CardTitle>
                            <CardDescription>{result.fertilizerRecommendation.name}</CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <p className="text-sm">{result.fertilizerRecommendation.description}</p>
                             <Button asChild className="w-full" variant="gradient">
                                <a 
                                  href={`https://www.google.com/search?q=buy+${encodeURIComponent(result.fertilizerRecommendation.name)}+fertilizer&tbm=shop&source=lnms&tbs=p_ord:p`}
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                >
                                  {t('cq_buy_now')}
                                </a>
                              </Button>
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  ) : (
                     <Card className="p-4 flex flex-col items-center text-center bg-red-50 border-red-200">
                        <AlertCircle className="h-8 w-8 mb-2 text-red-600" />
                        <h4 className="font-semibold text-lg text-red-800">{t('ic_result_not_crop')}</h4>
                        <p className="text-sm text-red-700">{result.recommendations}</p>
                    </Card>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </main>

       <footer className="bg-background border-t mt-16">
        <div className="container mx-auto py-6 px-6 lg:px-8 text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} {t('title')}. {t('footer_rights')}
        </div>
      </footer>
    </div>
  );
}
