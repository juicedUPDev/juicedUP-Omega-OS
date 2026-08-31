import ReactMarkdown from 'react-markdown';
import { systemAnalysisWorkflowText } from '../data/knowledge';

export default function KnowledgeVault() {
  return (
    <div className="flex flex-col h-full w-full">
      <div className="markdown-body">
        <ReactMarkdown>{systemAnalysisWorkflowText}</ReactMarkdown>
      </div>
    </div>
  );
}
