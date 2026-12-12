import type { Metadata } from 'next';
import { ExternalLink, Settings } from 'lucide-react';
import {
  Accordion,
  Alert,
  Button,
  Card,
  Checkbox,
  Collapsible,
  CommentBubble,
  ConfirmationDialog,
  FormField,
  Input,
  LinkButton,
  Pagination,
  PasswordInput,
  Radio,
  SearchInput,
  TextArea,
  ToggleSwitch,
  Tooltip,
} from '@/components';
import { Select } from '@/components/Select';
import { Slider } from '@/components/Slider';

export const metadata: Metadata = {
  title: 'Components',
  description: 'Interactive preview of the reusable Nebula interface controls.',
};

const options = [
  { label: 'Option 1', value: 'option-1' },
  { label: 'Option 2', value: 'option-2' },
  { label: 'Option 3', value: 'option-3' },
] as const;

function PreviewGroup({
  title,
  children,
}: Readonly<{ title: string; children: React.ReactNode }>) {
  return (
    <section>
      <h2 className="mb-3 text-base font-medium text-content-secondary">
        {title}
      </h2>
      <div className="flex flex-col items-start gap-group">{children}</div>
    </section>
  );
}

export default function ComponentsPage() {
  return (
    <main className="flex-1 px-6 py-8 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-[110rem]">
        <header className="mb-8">
          <p className="inline-flex rounded-lg bg-surface-muted px-3 py-2 text-sm font-semibold text-content">
            UI components
          </p>
          <h1 className="mt-4 text-3xl font-bold text-content">
            Nebula control preview
          </h1>
          <p className="mt-2 max-w-2xl text-content-secondary">
            Interact with each control to preview its real hover, focus,
            selected, error, loading and disabled states.
          </p>
        </header>

        <div className="grid gap-layout md:grid-cols-2 xl:grid-cols-4">
          <PreviewGroup title="Buttons">
            <Button>Default 1</Button>
            <Button accentSide="right">Default 2</Button>
            <Button>Hover 1</Button>
            <Button accentSide="right">Hover 2</Button>
            <Button status="error">Error 1</Button>
            <Button status="error" accentSide="right">
              Error 2
            </Button>
            <Button disabled>Disabled 1</Button>
            <Button disabled accentSide="right">
              Disabled 2
            </Button>
            <Button status="loading">Loading 1</Button>
            <Button status="loading" accentSide="right">
              Loading 2
            </Button>
            <LinkButton
              href="https://github.com/Nebula-EIP/Nebula-App"
              icon={<ExternalLink />}
              target="_blank"
            >
              Link button
            </LinkButton>
          </PreviewGroup>

          <div className="flex flex-col gap-layout">
            <PreviewGroup title="Inputs">
              <Input defaultValue="Default 1" aria-label="Default input one" />
              <Input
                defaultValue="Default 2"
                accentSide="right"
                aria-label="Default input two"
              />
              <Input defaultValue="Focus 1" aria-label="Focus input one" />
              <Input
                defaultValue="Focus 2"
                accentSide="right"
                aria-label="Focus input two"
              />
              <Input
                defaultValue="Error 1"
                error
                aria-label="Error input one"
              />
              <Input
                defaultValue="Error 2"
                accentSide="right"
                error
                aria-label="Error input two"
              />
              <Input
                defaultValue="Disabled 1"
                disabled
                aria-label="Disabled input one"
              />
              <Input
                defaultValue="Disabled 2"
                accentSide="right"
                disabled
                aria-label="Disabled input two"
              />
              <PasswordInput
                defaultValue="nebula-password"
                aria-label="Password input"
              />
            </PreviewGroup>

            <PreviewGroup title="Tooltip">
              <Tooltip content="Lorem ipsum is dummy text">
                <button
                  type="button"
                  className="rounded-lg bg-surface px-4 py-2 text-sm font-medium text-content shadow-block outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Hover or focus me
                </button>
              </Tooltip>
            </PreviewGroup>

            <PreviewGroup title="Comment bubble">
              <CommentBubble pointerSide="bottom">
                Persistent contextual comment
              </CommentBubble>
            </PreviewGroup>
          </div>

          <div className="flex flex-col gap-layout">
            <PreviewGroup title="Checkbox">
              <Checkbox label="Default" name="demo-checkbox-default" />
              <Checkbox
                label="Selected"
                defaultChecked
                name="demo-checkbox-selected"
              />
            </PreviewGroup>

            <PreviewGroup title="Dropdown">
              <Select options={options} aria-label="Select an option" />
            </PreviewGroup>

            <PreviewGroup title="Text area">
              <TextArea
                defaultValue="Lorem Ipsum is simply dummy text of the printing and typesetting industry."
                aria-label="Example text area"
              />
            </PreviewGroup>
          </div>

          <div className="flex flex-col gap-layout">
            <PreviewGroup title="Radio button">
              <Radio label="Default" name="demo-radio" value="default" />
              <Radio
                label="Selected"
                name="demo-radio"
                value="selected"
                defaultChecked
              />
            </PreviewGroup>

            <PreviewGroup title="Toggle switch">
              <ToggleSwitch label="Off" name="demo-toggle-off" />
              <ToggleSwitch label="On" defaultChecked name="demo-toggle-on" />
            </PreviewGroup>

            <PreviewGroup title="Slider">
              <div className="w-full min-w-64 max-w-md">
                <Slider defaultValue={50} aria-label="Example slider" />
              </div>
            </PreviewGroup>
          </div>
        </div>

        <section className="mt-section border-t border-content/15 pt-8">
          <div className="mb-8">
            <p className="inline-flex rounded-lg bg-surface-muted px-3 py-2 text-sm font-semibold text-content">
              UI molecules
            </p>
            <h2 className="mt-4 text-3xl font-bold text-content">
              Composed component preview
            </h2>
            <p className="mt-2 max-w-2xl text-content-secondary">
              These components combine the controls above while keeping the same
              ports, colors, typography and interaction rules.
            </p>
          </div>

          <div className="grid items-start gap-layout md:grid-cols-2 2xl:grid-cols-4">
            <div className="flex min-w-0 flex-col gap-layout">
              <PreviewGroup title="Search input">
                <div className="w-full max-w-md">
                  <SearchInput aria-label="Search components" />
                </div>
              </PreviewGroup>

              <PreviewGroup title="Card">
                <Card header={<h2>Card</h2>} className="w-full max-w-md">
                  <p className="text-content-secondary">
                    Flexible content area for text, settings, previews or future
                    node information.
                  </p>
                </Card>
              </PreviewGroup>

              <PreviewGroup title="Confirmation dialog">
                <ConfirmationDialog
                  trigger={<Button>Open question</Button>}
                  title="Question"
                  description="Are you sure?"
                />
              </PreviewGroup>
            </div>

            <div className="flex min-w-0 flex-col gap-layout">
              <PreviewGroup title="Form field">
                <div className="w-full max-w-sm">
                  <FormField label="Label" htmlFor="example-form-field">
                    <Input
                      id="example-form-field"
                      accentSide="right"
                      placeholder="Enter a value"
                    />
                  </FormField>
                </div>
              </PreviewGroup>

              <PreviewGroup title="Alert">
                <div className="flex w-full max-w-md flex-col gap-group">
                  <Alert variant="info">Info</Alert>
                  <Alert variant="success">Success</Alert>
                  <Alert variant="error">Error</Alert>
                </div>
              </PreviewGroup>

              <PreviewGroup title="Pagination">
                <div className="max-w-full overflow-x-auto pb-2">
                  <Pagination totalPages={12} />
                </div>
              </PreviewGroup>
            </div>

            <div className="flex min-w-0 flex-col gap-layout">
              <PreviewGroup title="Input with icon">
                <div className="w-full max-w-sm">
                  <Input
                    icon={<Settings />}
                    defaultValue="With icon"
                    aria-label="Input with settings icon"
                  />
                </div>
              </PreviewGroup>
            </div>

            <div className="flex min-w-0 flex-col gap-layout">
              <PreviewGroup title="Button with icon">
                <Button icon={<Settings />} accentSide="right">
                  With icon
                </Button>
              </PreviewGroup>

              <PreviewGroup title="Accordion">
                <div className="w-full max-w-md">
                  <Accordion
                    defaultValue="first"
                    items={[
                      {
                        value: 'first',
                        title: 'Accordion 1',
                        content:
                          'Accordion content can contain text, forms or any other reusable component.',
                      },
                      {
                        value: 'second',
                        title: 'Accordion 2',
                        content: 'Second accordion content.',
                      },
                      {
                        value: 'third',
                        title: 'Accordion 3',
                        content: 'Third accordion content.',
                      },
                    ]}
                  />
                </div>
              </PreviewGroup>

              <PreviewGroup title="Collapsible">
                <Collapsible
                  title="Standalone panel"
                  defaultOpen
                  className="w-full max-w-md"
                >
                  This panel opens independently from any accordion group.
                </Collapsible>
              </PreviewGroup>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
