'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AuthGuard } from '@/components/shared/AuthGuard';
import { StepConnectWhatsApp } from '@/components/onboarding/StepConnectWhatsApp';
import { StepBusinessInfo } from '@/components/onboarding/StepBusinessInfo';
import { StepProducts } from '@/components/onboarding/StepProducts';
import { StepTestBot } from '@/components/onboarding/StepTestBot';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';

const steps = [
  { label: 'WhatsApp', number: 1 },
  { label: 'Negocio', number: 2 },
  { label: 'Productos', number: 3 },
  { label: 'Prueba', number: 4 },
];

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const router = useRouter();

  const handleBusinessComplete = useCallback(
    async (data: {
      business_name: string;
      business_description: string;
      industry: string;
      target_audience: string;
    }) => {
      try {
        await api.put('/api/settings', data);
      } catch {
        // Continue anyway
      }
      setCurrentStep(3);
    },
    []
  );

  const handleProductsComplete = useCallback(
    async (data: {
      products: { name: string; description: string; price: string }[];
      faqs: { question: string; answer: string }[];
    }) => {
      try {
        await api.put('/api/settings/agent', {
          products_services: data.products.map((p) => ({ ...p, features: [] })),
          faqs: data.faqs,
        });
      } catch {
        // Continue anyway
      }
      setCurrentStep(4);
    },
    []
  );

  const handleFinish = useCallback(() => {
    router.push('/inbox');
  }, [router]);

  return (
    <AuthGuard>
      <div className="flex min-h-screen flex-col bg-wa-hover">
        {/* Header */}
        <header className="flex items-center justify-center border-b border-wa-border bg-wa-dark-header py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-wa-green">
            <span className="text-lg font-bold text-white">L</span>
          </div>
          <span className="ml-3 text-lg font-semibold text-white">Loomi</span>
        </header>

        {/* Step Indicator */}
        <div className="flex justify-center py-6">
          <div className="flex items-center gap-2">
            {steps.map((step, i) => (
              <div key={step.number} className="flex items-center">
                <div
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors',
                    currentStep === step.number
                      ? 'bg-wa-green text-white'
                      : currentStep > step.number
                        ? 'bg-wa-green/20 text-wa-green'
                        : 'bg-wa-border text-wa-text-secondary'
                  )}
                >
                  {currentStep > step.number ? '✓' : step.number}
                </div>
                <span
                  className={cn(
                    'ml-1.5 text-xs font-medium',
                    currentStep === step.number
                      ? 'text-wa-text-primary'
                      : 'text-wa-text-secondary'
                  )}
                >
                  {step.label}
                </span>
                {i < steps.length - 1 && (
                  <div
                    className={cn(
                      'ml-2 h-0.5 w-8',
                      currentStep > step.number ? 'bg-wa-green' : 'bg-wa-border'
                    )}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="flex-1 px-4 pb-12">
          <div className="mx-auto max-w-lg">
            {currentStep === 1 && (
              <StepConnectWhatsApp onComplete={() => setCurrentStep(2)} />
            )}
            {currentStep === 2 && (
              <StepBusinessInfo onComplete={handleBusinessComplete} />
            )}
            {currentStep === 3 && (
              <StepProducts onComplete={handleProductsComplete} />
            )}
            {currentStep === 4 && (
              <StepTestBot organizationId="" onComplete={handleFinish} />
            )}
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
