export interface DiaryEntry {
  id: number;
  title?: string;
  content: string;
  entryDate: string;
  wordCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface EntryFormData {
  title: string;
  content: string;
  entryDate: string;
}
