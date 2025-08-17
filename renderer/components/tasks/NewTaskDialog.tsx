import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { TaskSubmit, FileBase64 } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Plus,
  X,
  Folder,
  FileText,
  Upload,
  Globe,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { cn, formatFileSize } from '@/lib/utils';
import { toast } from 'sonner';

interface NewTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type Step = 'basics' | 'repo' | 'docs' | 'policies' | 'review';

export function NewTaskDialog({ open, onOpenChange }: NewTaskDialogProps) {
  const [currentStep, setCurrentStep] = useState<Step>('basics');
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, watch, setValue, reset } = useForm<TaskSubmit>({
    defaultValues: {
      title: '',
      description: '',
      repo: { type: 'local' },
      docs: { urls: [], files: [] },
      limits: { maxFiles: 100, maxLines: 10000, timeoutSec: 3600 },
      gates: { requireApprovalFor: [] },
      metadata: {},
    },
  });

  const [urls, setUrls] = useState<string[]>([]);
  const [newUrl, setNewUrl] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<FileBase64[]>([]);

  const watchedValues = watch();

  const steps: { id: Step; title: string; description: string }[] = [
    { id: 'basics', title: 'Basics', description: 'Task details' },
    { id: 'repo', title: 'Repository', description: 'Source code location' },
    { id: 'docs', title: 'Documentation', description: 'Reference materials' },
    { id: 'policies', title: 'Policies', description: 'Limits and approvals' },
    { id: 'review', title: 'Review', description: 'Confirm and submit' },
  ];

  const currentStepIndex = steps.findIndex((s) => s.id === currentStep);

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStep(steps[currentStepIndex + 1].id);
    }
  };

  const handlePrevious = () => {
    if (currentStepIndex > 0) {
      setCurrentStep(steps[currentStepIndex - 1].id);
    }
  };

  const handleAddUrl = () => {
    if (newUrl.trim() && !urls.includes(newUrl.trim())) {
      const updatedUrls = [...urls, newUrl.trim()];
      setUrls(updatedUrls);
      setValue('docs.urls', updatedUrls);
      setNewUrl('');
    }
  };

  const handleRemoveUrl = (index: number) => {
    const updatedUrls = urls.filter((_, i) => i !== index);
    setUrls(updatedUrls);
    setValue('docs.urls', updatedUrls);
  };

  const handleSelectFolder = async () => {
    try {
      const path = await window.electronAPI.dialog.openDir();
      if (path) {
        setValue('repo.path', path);
        setValue('repo.type', 'local');
      }
    } catch (error) {
      toast.error('Failed to select folder');
    }
  };

  const handleSelectFiles = async () => {
    try {
      const files = await window.electronAPI.dialog.openFiles();
      if (files.length > 0) {
        const fileBase64s = await window.electronAPI.fs.readFilesBase64(files.map((f) => f.path));
        setSelectedFiles([...selectedFiles, ...fileBase64s]);
        setValue('docs.files', [
          ...selectedFiles,
          ...fileBase64s.map((f) => ({ ...f, dataBase64: f.base64 })),
        ]);
      }
    } catch (error) {
      toast.error('Failed to select files');
    }
  };

  const handleRemoveFile = (index: number) => {
    const updatedFiles = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(updatedFiles);
    setValue(
      'docs.files',
      updatedFiles.map((f) => ({ ...f, dataBase64: f.base64 }))
    );
  };

  const onSubmit = async (data: TaskSubmit) => {
    setSubmitting(true);
    try {
      // TODO: Implement actual API call
      await new Promise((resolve) => setTimeout(resolve, 2000));

      toast.success('Task created successfully!');
      onOpenChange(false);
      reset();
      setCurrentStep('basics');
      setUrls([]);
      setSelectedFiles([]);
    } catch (error) {
      toast.error('Failed to create task');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 'basics':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Task Title *</Label>
              <Input
                id="title"
                {...register('title', { required: true })}
                placeholder="Fix authentication bug"
              />
            </div>
            <div>
              <Label htmlFor="description">Description *</Label>
              <textarea
                id="description"
                {...register('description', { required: true })}
                className="w-full px-3 py-2 border border-input rounded-md bg-background min-h-[100px]"
                placeholder="Describe what the agent should do..."
              />
            </div>
          </div>
        );

      case 'repo':
        return (
          <div className="space-y-4">
            <div>
              <Label>Repository Type</Label>
              <div className="flex space-x-2 mt-2">
                <Button
                  type="button"
                  variant={watchedValues.repo.type === 'local' ? 'default' : 'outline'}
                  onClick={() => setValue('repo.type', 'local')}
                  className="flex-1"
                >
                  <Folder className="h-4 w-4 mr-2" />
                  Local Folder
                </Button>
                <Button
                  type="button"
                  variant={watchedValues.repo.type === 'git' ? 'default' : 'outline'}
                  onClick={() => setValue('repo.type', 'git')}
                  className="flex-1"
                >
                  <Globe className="h-4 w-4 mr-2" />
                  Git Repository
                </Button>
              </div>
            </div>

            {watchedValues.repo.type === 'local' ? (
              <div>
                <Label>Local Path</Label>
                <div className="flex space-x-2 mt-2">
                  <Input {...register('repo.path')} placeholder="/path/to/project" readOnly />
                  <Button type="button" onClick={handleSelectFolder}>
                    Browse
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <Label htmlFor="repoUrl">Git URL *</Label>
                  <Input
                    id="repoUrl"
                    {...register('repo.url')}
                    placeholder="https://github.com/user/repo.git"
                  />
                </div>
                <div>
                  <Label htmlFor="branch">Branch</Label>
                  <Input
                    id="branch"
                    {...register('repo.branch')}
                    placeholder="main"
                    defaultValue="main"
                  />
                </div>
              </div>
            )}
          </div>
        );

      case 'docs':
        return (
          <div className="space-y-4">
            <div>
              <Label>Reference URLs</Label>
              <div className="flex space-x-2 mt-2">
                <Input
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://docs.example.com"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddUrl()}
                />
                <Button type="button" onClick={handleAddUrl}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {urls.length > 0 && (
                <div className="mt-2 space-y-1">
                  {urls.map((url, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-muted p-2 rounded"
                    >
                      <span className="text-sm truncate">{url}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveUrl(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <Label>File Attachments</Label>
              <Button type="button" onClick={handleSelectFiles} className="w-full mt-2">
                <Upload className="h-4 w-4 mr-2" />
                Select Files
              </Button>
              {selectedFiles.length > 0 && (
                <div className="mt-2 space-y-1">
                  {selectedFiles.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-muted p-2 rounded"
                    >
                      <div className="flex items-center space-x-2">
                        <FileText className="h-4 w-4" />
                        <span className="text-sm">{file.name}</span>
                        <Badge variant="outline">{formatFileSize(file.size)}</Badge>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveFile(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      case 'policies':
        return (
          <div className="space-y-4">
            <div>
              <Label>Resource Limits</Label>
              <div className="grid grid-cols-2 gap-3 mt-2">
                <div>
                  <Label htmlFor="maxFiles" className="text-xs">
                    Max Files
                  </Label>
                  <Input
                    id="maxFiles"
                    type="number"
                    {...register('limits.maxFiles')}
                    defaultValue={100}
                  />
                </div>
                <div>
                  <Label htmlFor="maxLines" className="text-xs">
                    Max Lines
                  </Label>
                  <Input
                    id="maxLines"
                    type="number"
                    {...register('limits.maxLines')}
                    defaultValue={10000}
                  />
                </div>
              </div>
              <div className="mt-2">
                <Label htmlFor="timeout" className="text-xs">
                  Timeout (seconds)
                </Label>
                <Input
                  id="timeout"
                  type="number"
                  {...register('limits.timeoutSec')}
                  defaultValue={3600}
                />
              </div>
            </div>

            <div>
              <Label>Approval Gates</Label>
              <div className="space-y-2 mt-2">
                {['push', 'pr', 'message'].map((gate) => (
                  <label key={gate} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      value={gate}
                      {...register('gates.requireApprovalFor')}
                      className="rounded border-input"
                    />
                    <span className="text-sm capitalize">Require approval for {gate}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      case 'review':
        return (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Task Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Title</Label>
                  <p className="font-medium">{watchedValues.title}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Description</Label>
                  <p className="text-sm">{watchedValues.description}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Repository</Label>
                  <p className="text-sm">
                    {watchedValues.repo.type === 'local'
                      ? `Local: ${watchedValues.repo.path}`
                      : `Git: ${watchedValues.repo.url}`}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Documentation</Label>
                  <p className="text-sm">
                    {urls.length} URLs, {selectedFiles.length} files
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Task</DialogTitle>
          <DialogDescription>Configure your agent task step by step</DialogDescription>
        </DialogHeader>

        {/* Step indicator */}
        <div className="flex items-center justify-between py-4">
          {steps.map((step, index) => (
            <div
              key={step.id}
              className={cn(
                'flex items-center space-x-2',
                index <= currentStepIndex ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium',
                  index < currentStepIndex
                    ? 'bg-primary text-primary-foreground'
                    : index === currentStepIndex
                      ? 'bg-primary/20 text-primary border-2 border-primary'
                      : 'bg-muted'
                )}
              >
                {index + 1}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium">{step.title}</p>
                <p className="text-xs text-muted-foreground">{step.description}</p>
              </div>
              {index < steps.length - 1 && <div className="w-8 h-px bg-border hidden sm:block" />}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="py-4">{renderStepContent()}</div>

          <DialogFooter>
            <div className="flex justify-between w-full">
              <Button
                type="button"
                variant="outline"
                onClick={handlePrevious}
                disabled={currentStepIndex === 0}
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>

              <div className="flex space-x-2">
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                {currentStepIndex === steps.length - 1 ? (
                  <Button type="submit" disabled={submitting}>
                    {submitting ? 'Creating...' : 'Create Task'}
                  </Button>
                ) : (
                  <Button type="button" onClick={handleNext}>
                    Next
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                )}
              </div>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
