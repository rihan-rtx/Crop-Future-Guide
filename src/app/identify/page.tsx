
'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Leaf, Upload, Loader2, CheckCircle, XCircle, Percent } from 'lucide-react';
import Link from 'next/link';
import { LanguageSwitcher } from '@/components/language-switcher';
import { useLanguage } from '@/hooks/use-language';
import { identifyCrop } from '@/ai/flows/identify-crop-flow';
import type { IdentifyCropOutput } from '@/ai/schemas/identify-crop-schemas';
import { useToast } from '@/hooks/use-toast';
import { AnimatePresence, motion } from 'framer-motion';
import Image from 'next/image';

export default function IdentifyPage() {
  const { t } = useLanguage();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageData, setImageData] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<IdentifyCropOutput | null>(null);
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

  const handleIdentifyClick = async () => {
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
      const output = await identifyCrop({ photoDataUri: imageData });
      setResult(output);
    } catch (error) {
      console.error("Identification failed:", error);
      const errorMessage = (error as Error).message || '';
      const isOverloaded = errorMessage.includes('503') || errorMessage.toLowerCase().includes('service unavailable') || errorMessage.toLowerCase().includes('overloaded');
      
      toast({
        variant: "destructive",
        title: t('cpp_error_title'),
        description: isOverloaded ? t('ic_error_service_unavailable') : t('ic_error_api'),
      });
    } finally {
      setIsLoading(false);
    }
  };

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
            <CardTitle className="text-2xl">{t('ic_title')}</CardTitle>
            <CardDescription>{t('ic_description')}</CardDescription>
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

            <Button onClick={handleIdentifyClick} className="w-full mt-6" disabled={isLoading || !imageData}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('ic_identifying_button')}
                </>
              ) : (
                t('ic_identify_button')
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
                  <h3 className="text-lg font-semibold text-center mb-4">{t('ic_results_title')}</h3>
                  <div className="grid grid-cols-1 gap-4">
                    {result.isCrop ? (
                        <>
                            <ResultCard icon={CheckCircle} title={t('ic_result_crop_name')} value={result.cropName} color="text-green-600" />
                            <ResultCard icon={Percent} title={t('ic_result_confidence')} value={`${result.confidence.toFixed(0)}%`} />
                            {result.notes && <p className="text-sm text-center text-muted-foreground p-4 bg-accent/50 rounded-md">{result.notes}</p>}
                        </>
                    ) : (
                        <ResultCard icon={XCircle} title={t('ic_result_not_crop')} value={result.notes || t('ic_result_not_crop_desc')} color="text-red-600" />
                    )}
                  </div>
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

// Helper component for displaying result cards
function ResultCard({ icon: Icon, title, value, color = 'text-primary' }: {
    icon: React.ElementType,
    title: string,
    value: string,
    color?: string
}) {
    return (
        <Card className="p-4 flex flex-col items-center text-center bg-gray-50">
            <Icon className={`h-8 w-8 mb-2 ${color}`} />
            <h4 className="font-semibold text-sm text-muted-foreground">{title}</h4>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
        </Card>
    );
}
