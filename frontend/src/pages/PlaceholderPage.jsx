import { Badge, Card, Container, SectionHeading } from '../components/common';

export function PlaceholderPage({ title }) {
  return (
    <section className="py-16 sm:py-24 bg-charcoal-50">
      <Container size="narrow">
        <Card padding="lg">
          <Badge variant="orange">Route Ready</Badge>
          <SectionHeading
            title={title}
            subtitle="This route is configured within the shared PageLayout. Full page content will be implemented in upcoming phases."
            as="h1"
            className="mt-4"
          />
        </Card>
      </Container>
    </section>
  );
}

export default PlaceholderPage;
