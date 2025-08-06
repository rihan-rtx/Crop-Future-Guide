
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getDetailedAnalysis } from "@/ai/flows/get-detailed-analysis-flow";
import type { GetDetailedAnalysisOutput, GetDetailedAnalysisInput } from "@/ai/schemas/detailed-analysis-schemas";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Leaf, MapPin, Sun, Droplets, Scaling, BarChart3, TrendingUp, Check, Shield, Star, Award, Search, ShoppingBag } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "@/hooks/use-language";
import { z } from "zod";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Separator } from "./ui/separator";

const formSchema = z.object({
  cropName: z.string().optional(),
  location: z.string().min(2, "Location is required."),
  climate: z.string().min(2, "Climatic conditions are required."),
  soil: z.string().min(2, "Soil conditions are required."),
  landSize: z.coerce.number().min(0.1, "Land size must be a positive number."),
});

type FormValues = z.infer<typeof formSchema>;

interface DetailedAnalysisProps {
    showCropNameInput?: boolean;
    showLandSizeInput?: boolean;
}

export function DetailedAnalysis({ showCropNameInput = true, showLandSizeInput = true }: DetailedAnalysisProps) {
  const [analysis, setAnalysis] = useState<GetDetailedAnalysisOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { t } = useLanguage();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cropName: "",
      location: "",
      climate: "",
      soil: "",
      landSize: 1,
    },
  });

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true);
    setAnalysis(null);
    try {
      // If crop name input is hidden, ensure it's empty for the API call
      const apiValues = {
        ...values,
        cropName: showCropNameInput ? values.cropName : "",
      };
      const result = await getDetailedAnalysis(apiValues);
      setAnalysis(result);
    } catch (error) {
      console.error("Analysis failed:", error);
      toast({
        variant: "destructive",
        title: t('cpp_error_title'),
        description: t('da_error_description'),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const ProfitPotentialBadge = ({ potential }: { potential: string }) => {
      let colorClasses = "bg-gray-500 text-white";
      if (potential.toLowerCase() === 'high') colorClasses = "bg-green-600 text-white";
      if (potential.toLowerCase() === 'medium') colorClasses = "bg-yellow-500 text-white";
      if (potential.toLowerCase() === 'low') colorClasses = "bg-red-600 text-white";

      return <Badge className={colorClasses}>{potential}</Badge>
  }

  const getTitle = () => {
    if (!showCropNameInput) return t('da_find_best_crop');
    return t('da_title');
  }

  const getDescription = () => {
    if (!showCropNameInput) return t('da_find_best_crop_desc');
    return t('da_description');
  }

  const getButtonText = () => {
    if (isLoading) return t('da_analyzing');
    if (!showCropNameInput) return t('da_suggest_best_crop');
    return t('da_get_analysis');
  }

  return (
    <Card className="w-full shadow-lg border-2 border-primary/10">
      <CardHeader>
        <div className="flex items-center gap-4">
            {showCropNameInput ? <BarChart3 className="h-8 w-8 text-primary" /> : <Search className="h-8 w-8 text-primary" />}
            <div>
              <CardTitle className="text-xl font-semibold">{getTitle()}</CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
                {getDescription()}
              </CardDescription>
            </div>
          </div>
      </CardHeader>
      <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                 {showCropNameInput && <FormField
                  control={form.control}
                  name="cropName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><Leaf className="h-4 w-4"/> {t('da_crop_name')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('da_crop_name_placeholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />}
                 <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><MapPin className="h-4 w-4"/> {t('da_location')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('da_location_placeholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="climate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><Sun className="h-4 w-4"/> {t('da_climate')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('da_climate_placeholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="soil"
                  render={({ field }) => (
                    <FormItem className={!showCropNameInput ? 'md:col-span-2' : ''}>
                      <FormLabel className="flex items-center gap-2"><Droplets className="h-4 w-4"/> {t('da_soil')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('da_soil_placeholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 {showLandSizeInput && <FormField
                  control={form.control}
                  name="landSize"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel className="flex items-center gap-2"><Scaling className="h-4 w-4"/> {t('da_land_size')}</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder={t('da_land_size_placeholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />}
              </div>
              <Button type="submit" variant="gradient" size="lg" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {getButtonText()}
              </Button>
            </form>
          </Form>

           <AnimatePresence>
            {analysis && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="mt-8 pt-8 border-t"
              >
                {analysis.prediction && (
                    <>
                        <h3 className="text-2xl font-bold text-center mb-6">{t('da_prediction_title')}: {analysis.prediction.cropName}</h3>
                        <div className="grid md:grid-cols-2 gap-6">
                            <Card>
                                <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp/> {t('da_estimated_price')}</CardTitle></CardHeader>
                                <CardContent><p className="text-2xl font-bold text-primary">{analysis.prediction.estimatedPrice}</p></CardContent>
                            </Card>
                             <Card>
                                <CardHeader><CardTitle className="text-base flex items-center gap-2"><Check/> {t('da_estimated_yield')}</CardTitle></CardHeader>
                                <CardContent><p className="text-2xl font-bold">{analysis.prediction.estimatedYield}</p></CardContent>
                            </Card>
                             <Card>
                                <CardHeader><CardTitle className="text-base flex items-center gap-2"><Star/> {t('da_suitability')}</CardTitle></CardHeader>
                                <CardContent>
                                    <div className="flex items-center gap-4">
                                        <Progress value={analysis.prediction.seasonalSuitability} className="h-3" />
                                        <span className="text-lg font-bold">{analysis.prediction.seasonalSuitability}%</span>
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader><CardTitle className="text-base flex items-center gap-2"><Shield/> {t('da_profit_potential')}</CardTitle></CardHeader>
                                <CardContent><ProfitPotentialBadge potential={analysis.prediction.profitPotential} /></CardContent>
                            </Card>
                        </div>
                    </>
                )}
                {analysis.suggestions && (
                     <>
                        <h3 className="text-2xl font-bold text-center mb-6">{t('da_suggestions_title')}</h3>
                        <div className="space-y-4">
                        {analysis.suggestions.map((s, i) => (
                            <Card key={i} className="p-4 overflow-hidden">
                                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                                    <div className="md:col-span-2">
                                        <h4 className="font-bold text-lg text-primary flex items-center gap-2"><Award/> {s.cropName}</h4>
                                        <p className="text-sm text-muted-foreground mt-1">{s.reason}</p>
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-sm font-medium">{t('da_estimated_price')}</p>
                                        <p className="font-semibold">{s.estimatedPrice}</p>
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-sm font-medium">{t('da_suitability')}</p>
                                        <div className="flex items-center gap-2">
                                            <Progress value={s.seasonalSuitability} className="h-2 w-16" />
                                            <span className="text-sm">{s.seasonalSuitability}%</span>
                                        </div>
                                    </div>
                                     <div className="space-y-2">
                                        <p className="text-sm font-medium">{t('da_profit_potential')}</p>
                                        <ProfitPotentialBadge potential={s.profitPotential} />
                                    </div>
                                </div>
                                <Separator className="my-4"/>
                                 <div className="bg-blue-50 border-blue-200 border rounded-md p-4">
                                    <h5 className="text-sm font-semibold flex items-center gap-2 text-blue-800">
                                      <ShoppingBag className="h-5 w-5"/>
                                      {t('da_fertilizer_recommendation')}
                                    </h5>
                                    <p className="font-bold text-base text-blue-900 mt-1">{s.fertilizerRecommendation.name}</p>
                                    <p className="text-sm text-blue-700 mt-2">{s.fertilizerRecommendation.description}</p>
                                     <Button asChild className="w-full mt-4" variant="gradient">
                                        <a 
                                          href={`https://www.google.com/search?q=buy+${encodeURIComponent(s.fertilizerRecommendation.name)}&tbm=shop&source=lnms&tbs=p_ord:p`}
                                          target="_blank" 
                                          rel="noopener noreferrer"
                                        >
                                          {t('cq_buy_now')}
                                        </a>
                                      </Button>
                                </div>
                            </Card>
                        ))}
                        </div>
                    </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
      </CardContent>
    </Card>
  );
}
