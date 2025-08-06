
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Leaf, Calendar as CalendarIcon, MapPin, Loader2, TrendingUp, Check, Star, Shield } from 'lucide-react';
import Link from 'next/link';
import { LanguageSwitcher } from '@/components/language-switcher';
import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage } from '@/hooks/use-language';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getDetailedAnalysis } from '@/ai/flows/get-detailed-analysis-flow';
import type { CropPrediction } from '@/ai/schemas/detailed-analysis-schemas';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

const formSchema = z.object({
  cropName: z.string().min(1, { message: 'Crop name is required.' }),
  location: z.string().min(2, 'Location is required.'),
  farmSize: z.coerce.number().min(0.1, 'Land size must be a positive number.'),
  plantingDate: z.date({ required_error: 'Planting date is required.' }),
});

type FormValues = z.infer<typeof formSchema>;


export default function PredictPage() {
  const { t } = useLanguage();
  const [prediction, setPrediction] = useState<CropPrediction | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cropName: '',
      location: '',
      farmSize: 1,
      plantingDate: new Date(),
    },
  });

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true);
    setPrediction(null);
    try {
      // For this page, we are not using climate/soil, so we pass placeholders.
      // The AI is flexible enough to work with the core info provided.
      const result = await getDetailedAnalysis({
        cropName: values.cropName,
        location: values.location,
        landSize: values.farmSize,
        climate: "Not specified", // Placeholder
        soil: "Not specified", // Placeholder
      });

      if (result.prediction) {
        setPrediction(result.prediction);
      } else {
        // This case might happen if the AI couldn't find data for the crop.
        toast({
          variant: "destructive",
          title: t('cpp_error_title'),
          description: t('epp_error_no_data').replace('{cropName}', values.cropName),
        });
      }
    } catch (error) {
      console.error("Prediction failed:", error);
      toast({
        variant: "destructive",
        title: t('cpp_error_title'),
        description: t('cpp_error_description'),
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const ProfitPotentialBadge = ({ potential }: { potential: string | undefined }) => {
      if (!potential) return <Badge>N/A</Badge>;
      let colorClasses = "bg-gray-500 text-white";
      if (potential.toLowerCase() === 'high') colorClasses = "bg-green-600 text-white";
      if (potential.toLowerCase() === 'medium') colorClasses = "bg-yellow-500 text-white";
      if (potential.toLowerCase() === 'low') colorClasses = "bg-red-600 text-white";

      return <Badge className={colorClasses}>{potential}</Badge>
  }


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
            <CardTitle className="text-2xl">{t('epp_title')}</CardTitle>
            <CardDescription>{t('epp_description')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="cropName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('epp_crop_name_label')}</FormLabel>
                        <FormControl>
                          <Input placeholder={t('epp_crop_name_placeholder')} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="plantingDate"
                    render={({ field }) => (
                      <FormItem>
                         <FormLabel>{t('epp_planting_date_label')}</FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant={"outline"}
                                  className="w-full justify-start text-left font-normal"
                                >
                                  <CalendarIcon className="mr-2 h-4 w-4" />
                                  {field.value ? format(field.value, "PPP") : <span>{t('epp_pick_date')}</span>}
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                         <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('epp_location_label')}</FormLabel>
                        <FormControl>
                          <Input placeholder={t('epp_location_placeholder')} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="farmSize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('epp_farm_size_label')}</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder={t('epp_farm_size_placeholder')} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t('epp_calculating_button')}
                    </>
                  ) : (
                    t('epp_predict_button')
                  )}
                </Button>
              </form>
            </Form>
            
            <AnimatePresence>
              {prediction && (
                <motion.div 
                  className="mt-8 pt-6 border-t"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <h3 className="text-lg font-semibold text-center mb-4">{t('epp_results_title')}</h3>
                   <div className="grid md:grid-cols-2 gap-6">
                      <Card>
                          <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp/> {t('da_estimated_price')}</CardTitle></CardHeader>
                          <CardContent><p className="text-2xl font-bold text-primary">{prediction.estimatedPrice}</p></CardContent>
                      </Card>
                       <Card>
                          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Check/> {t('da_estimated_yield')}</CardTitle></CardHeader>
                          <CardContent><p className="text-2xl font-bold">{prediction.estimatedYield}</p></CardContent>
                      </Card>
                       <Card>
                          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Star/> {t('da_suitability')}</CardTitle></CardHeader>
                          <CardContent>
                              <div className="flex items-center gap-4">
                                  <Progress value={prediction.seasonalSuitability} className="h-3" />
                                  <span className="text-lg font-bold">{prediction.seasonalSuitability}%</span>
                              </div>
                          </CardContent>
                      </Card>
                      <Card>
                          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Shield/> {t('da_profit_potential')}</CardTitle></CardHeader>
                          <CardContent><ProfitPotentialBadge potential={prediction.profitPotential} /></CardContent>
                      </Card>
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

    