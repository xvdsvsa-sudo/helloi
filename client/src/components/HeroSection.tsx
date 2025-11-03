import { Button } from '@/components/ui/button';
import { Play, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useLocation } from 'wouter';
import heroImage from '@assets/generated_images/diverse_students_using_AI_education_31088b87.png';

export function HeroSection() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
      
      <div className="container relative z-10 px-4 md:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm font-medium">AI-Powered Learning Platform</span>
            </div>

            <h1 className="text-5xl md:text-6xl font-bold tracking-tight leading-tight">
              {t('hero.title')}
            </h1>

            <p className="text-xl text-muted-foreground leading-relaxed max-w-xl">
              {t('hero.subtitle')}
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="gap-2"
                onClick={() => setLocation('/register')}
                data-testid="button-start-trial"
              >
                {t('hero.cta.start')}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="gap-2 backdrop-blur-sm"
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                data-testid="button-watch-demo"
              >
                <Play className="h-4 w-4" />
                {t('hero.cta.demo')}
              </Button>
            </div>

            <div className="flex items-center gap-8 pt-4">
              <div>
                <div className="text-3xl font-bold">50K+</div>
                <div className="text-sm text-muted-foreground">Active Students</div>
              </div>
              <div className="h-12 w-px bg-border" />
              <div>
                <div className="text-3xl font-bold">2K+</div>
                <div className="text-sm text-muted-foreground">Teachers</div>
              </div>
              <div className="h-12 w-px bg-border" />
              <div>
                <div className="text-3xl font-bold">98%</div>
                <div className="text-sm text-muted-foreground">Satisfaction</div>
              </div>
            </div>
          </div>

          <div className="relative lg:block hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent z-10 rounded-2xl" />
            <img
              src={heroImage}
              alt="Students using AI education platform"
              className="rounded-2xl shadow-2xl w-full object-cover"
              data-testid="img-hero"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
