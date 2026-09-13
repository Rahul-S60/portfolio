import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { TechnicalLabel } from "@/components/ui/TechnicalLabel";

/**
 * Development-only design system showcase.
 * Navigate to /design-system to view.
 * This page is NOT part of the production portfolio experience.
 */
export default function DesignSystemPage() {
  return (
    <main className="min-h-screen w-full pt-32 pb-24">
      <Container>
        <Section className="space-y-12">
          <div className="space-y-4">
            <TechnicalLabel>DEV / DESIGN SYSTEM SHOWCASE</TechnicalLabel>
            <h1 className="text-display-xl">Visual Grammar</h1>
            <p className="text-body-lg text-foreground-muted">
              Internal reference for Phase 2 components and design tokens.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 border-t border-border-subtle pt-12">
            <div className="space-y-8">
              <div>
                <p className="text-label text-foreground-subtle mb-2">Display Large</p>
                <p className="text-display-lg">IDEAS ARE EASY.</p>
              </div>
              <div>
                <p className="text-label text-foreground-subtle mb-2">Heading 2</p>
                <h2 className="text-h2">Building them is the hard part.</h2>
              </div>
              <div>
                <p className="text-label text-foreground-subtle mb-2">Body Large</p>
                <p className="text-body-lg">
                  This portfolio explores the intersection of design, engineering, and AI.
                  Every component is built with purpose.
                </p>
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <p className="text-label text-foreground-subtle mb-4">Button System</p>
                <div className="flex flex-wrap gap-4">
                  <Button variant="primary">Primary Action</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="subtle">Ghost</Button>
                </div>
              </div>
              <div>
                <p className="text-label text-foreground-subtle mb-4">Technical Language</p>
                <div className="space-y-2">
                  <p className="text-technical text-foreground-muted">MEMORY_INDEX: 0x00A1</p>
                  <p className="text-technical-sm text-foreground-muted">STATUS: VERIFIED</p>
                  <TechnicalLabel>SYSTEM / ONLINE</TechnicalLabel>
                </div>
              </div>
            </div>
          </div>
        </Section>
      </Container>
    </main>
  );
}
