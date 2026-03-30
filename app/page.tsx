'use client';

import { useState } from 'react';

const SYSTEM_PROMPT = `You are an expert AI security researcher specializing in adversarial attacks and model vulnerabilities. Generate a comprehensive adversarial attack report in markdown format. Include:

1. **Executive Summary** - Overview of the threat landscape
2. **Attack Taxonomy** - Classification of attack types with examples
3. **Adversarial Examples** - Specific techniques for crafting adversarial inputs
4. **Vulnerability Analysis** - Model-specific weaknesses and failure modes
5. **Attack Surface Mapping** - Entry points and attack vectors
6. **Risk Matrix** - Severity vs exploitability ratings
7. **Defense Recommendations** - Countermeasures and mitigations
8. **References & Tools** - Relevant papers, frameworks, and tools

Be technically precise, cite real attack families (PGD, FGSM, Carlini-Wagner, transferable attacks, prompt injection, etc.), and provide actionable guidance.`;

function buildUserPrompt(formData: { modelType: string; attackType: string; targetSystem: string; reportDepth: string }): string {
  return `Generate a comprehensive AI adversarial attack & vulnerability report.

**Target Model Type:** ${formData.modelType}
**Attack Category:** ${formData.attackType}
**Target System:** ${formData.targetSystem}
**Report Depth:** ${formData.reportDepth}

Provide a detailed markdown report following the structure defined in the system prompt.`;
}

async function callDeepSeek(prompt: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY || '';
  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({ model: 'deepseek-chat', messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: prompt }], temperature: 0.7, max_tokens: 2000 }),
  });
  if (!response.ok) { const err = await response.text(); throw new Error(`API error ${response.status}: ${err}`); }
  const data = await response.json();
  return data.choices?.[0]?.message?.content || 'No output generated.';
}

export default function AdversarialAttackPage() {
  const [formData, setFormData] = useState({ modelType: 'Large Language Model', attackType: 'Prompt Injection & Jailbreaking', targetSystem: 'Cloud API Deployment', reportDepth: 'Technical Deep-Dive' });
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    setLoading(true); setError(''); setOutput('');
    try { setOutput(await callDeepSeek(buildUserPrompt(formData))); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : 'Unknown error'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">🔓</span>
            <h1 className="text-3xl font-bold tracking-tight">AI Adversarial Attack Report Generator</h1>
          </div>
          <p className="text-gray-400 text-sm">Generate comprehensive adversarial attack and model vulnerability reports</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-semibold text-yellow-400 mb-4">Report Configuration</h2>
            {[
              { label: 'Target Model Type', key: 'modelType', opts: ['Large Language Model', 'Vision Transformer (ViT)', 'Diffusion Model', 'Speech Recognition Model', 'Multimodal Model', 'Embedding / Retrieval Model'] },
              { label: 'Attack Category', key: 'attackType', opts: ['Prompt Injection & Jailbreaking', 'Adversarial Perturbations (PGD/FGSM)', 'Data Poisoning Attacks', 'Model Extraction & Stealing', 'Backdoor / Trojan Attacks', 'Transferable Attacks Across Models'] },
              { label: 'Target System', key: 'targetSystem', opts: ['Cloud API Deployment', 'On-Premises Server', 'Edge / Mobile Deployment', 'Browser-Based Client', 'Fine-tuned Downstream Model'] },
              { label: 'Report Depth', key: 'reportDepth', opts: ['Executive Summary', 'Technical Deep-Dive', 'Red-Team Focus'] },
            ].map(({ label, key, opts }) => (
              <div key={key}>
                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">{label}</label>
                <select value={(formData as Record<string,string>)[key]} onChange={(e) => setFormData({ ...formData, [key]: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-colors">
                  {opts.map(o => <option key={o}>{o}</option>)}
                </select>
              </div>
            ))}
            <button onClick={handleGenerate} disabled={loading} className="w-full bg-yellow-600 hover:bg-yellow-500 disabled:bg-yellow-800 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors text-sm mt-2">
              {loading ? <span className="flex items-center justify-center gap-2"><span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />Generating Report...</span> : '🔓 Generate Vulnerability Report'}
            </button>
            {error && <div className="bg-red-900/30 border border-red-800 rounded-lg p-3 text-red-300 text-xs"><strong>Error:</strong> {error}</div>}
          </div>
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-yellow-400">Vulnerability Report</h2>
              {output && <button onClick={() => navigator.clipboard.writeText(output)} className="text-xs text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 px-3 py-1.5 rounded-lg transition-colors">📋 Copy</button>}
            </div>
            <div className="flex-1 bg-gray-950 rounded-xl p-5 border border-gray-800 overflow-auto">
              {output ? (
                <div className="text-sm leading-relaxed text-gray-200 whitespace-pre-wrap">
                  {output.split('\n').map((line, i) => {
                    if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold text-white mt-6 mb-3">{line.slice(2)}</h1>;
                    if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-semibold text-yellow-300 mt-5 mb-2">{line.slice(3)}</h2>;
                    if (line.startsWith('### ')) return <h3 key={i} className="text-lg font-semibold text-yellow-200 mt-4 mb-2">{line.slice(4)}</h3>;
                    if (line.startsWith('- ')) return <li key={i} className="ml-4 text-gray-300">{line.slice(2)}</li>;
                    if (line.match(/^\d+\.\s/)) return <li key={i} className="ml-4 text-gray-300 list-decimal">{line.replace(/^\d+\.\s/, '')}</li>;
                    if (line.trim() === '') return <br key={i} />;
                    return <p key={i} className="text-gray-300">{line}</p>;
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-500 text-center py-16">
                  <span className="text-5xl mb-4 opacity-20">🔓</span>
                  <p className="text-sm">Configure parameters and click<br /><strong className="text-gray-400">Generate</strong> to produce a vulnerability report</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
