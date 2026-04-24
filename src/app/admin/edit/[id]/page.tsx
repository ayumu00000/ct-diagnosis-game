'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Question } from '@/data/questions';
import { ArrowLeft, Upload, Save, Loader2, Info } from 'lucide-react';
import Link from 'next/link';

const COMMON_DISEASES = [
    // 正常・その他
    { name: '正常', kana: 'せいじょう' },
    { name: '骨折', kana: 'こっせつ' },
    { name: '骨盤骨折', kana: 'こつばんこっせつ' },
    { name: '多発外傷', kana: 'たはつがいしょう' },
    
    // 頭部・頸部
    { name: '脳出血', kana: 'のうしゅっけつ' },
    { name: '脳梗塞', kana: 'のうこうそく' },
    { name: 'くも膜下出血', kana: 'くもまくかしゅっけつ' },
    { name: '脳腫瘍', kana: 'のうしゅよう' },
    { name: '脳膿瘍', kana: 'のうのうよう' },
    { name: '水頭症', kana: 'すいとうしょう' },
    { name: '頭蓋骨骨折', kana: 'ずがいこつこっせつ' },
    { name: '副鼻腔炎', kana: 'ふくびくうえん' },
    { name: '甲状腺がん', kana: 'こうじょうせんがん' },
    { name: '甲状腺腫大', kana: 'こうじょうせんしゅだい' },
    { name: '喉頭がん', kana: 'こうとうがん' },
    { name: '咽頭がん', kana: 'いんとうがん' },
    { name: '唾液腺結石', kana: 'だえきせんけっせき' },

    // 胸部
    { name: '肺炎', kana: 'はいえん' },
    { name: '間質性肺炎', kana: 'かんしつせいはいえん' },
    { name: '肺結核', kana: 'はいけっかく' },
    { name: '肺がん', kana: 'はいがん' },
    { name: '肺気腫', kana: 'はいきしゅ' },
    { name: '気管支拡張症', kana: 'きかんしかくちょうしょう' },
    { name: '気胸', kana: 'ききょう' },
    { name: '胸水', kana: 'きょうすい' },
    { name: '肺塞栓症', kana: 'はいそくせんしょう' },

    // 心血管
    { name: '大動脈瘤', kana: 'だいどうみゃくりゅう' },
    { name: '大動脈解離', kana: 'だいどうみゃくかいり' },
    { name: '急性心筋梗塞', kana: 'きゅうせいしんきんこうそく' },
    { name: '急性心不全', kana: 'きゅうせいしんふぜん' },

    // 腹部・消化器
    { name: '胃がん', kana: 'いがん' },
    { name: '大腸がん', kana: 'だいちょうがん' },
    { name: '肝細胞がん', kana: 'かんさいぼうがん' },
    { name: '肝血管腫', kana: 'かんけっかんしゅ' },
    { name: '脂肪肝', kana: 'しぼうかん' },
    { name: '肝損傷', kana: 'かんそんしょう' },
    { name: '脾損傷', kana: 'ひそんしょう' },
    { name: '胆道がん', kana: 'たんどうがん' },
    { name: '胆石症', kana: 'たんせきしょう' },
    { name: '膵臓がん', kana: 'すいぞうがん' },
    { name: '重症急性膵炎', kana: 'じゅうしょうきゅうせいすいえん' },
    { name: '虫垂炎', kana: 'ちゅうすいえん' },
    { name: '腸閉塞', kana: 'ちょうへいそく' },
    { name: '消化管穿孔', kana: 'しょうかかんせんこう' },
    { name: '腸間膜損傷', kana: 'ちょうかんまくそんしょう' },
    { name: '憩室炎', kana: 'けいしつえん' },
    { name: '感染性腸炎', kana: 'かんせんせいちょうえん' },
    { name: '腹水', kana: 'ふくすい' },

    // 泌尿器
    { name: '腎細胞がん', kana: 'じんさいぼうがん' },
    { name: '腎嚢胞', kana: 'じんのうほう' },
    { name: '尿路結石', kana: 'にょうろけっせき' },

    // 骨・関節
    { name: '椎間板ヘルニア', kana: 'ついかんばんへるにあ' },
    { name: '後縦靱帯骨化症', kana: 'こうじゅうじんたいこっかしょう' }
];

export default function EditQuestion() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;
    const isNew = id === 'new';

    const [isLoading, setIsLoading] = useState(!isNew);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    
    const [formData, setFormData] = useState<Partial<Question>>({
        id: isNew ? crypto.randomUUID() : id,
        dicomFolder: '',
        sliceCount: 0,
        keySlice: 1,
        correctAnswers: [],
        options: [],
        explanation: '',
        hint: ''
    });

    const [selectedDummyOptions, setSelectedDummyOptions] = useState<string[]>([]);
    const [customDummyInput, setCustomDummyInput] = useState('');
    const [diseaseSearchQuery, setDiseaseSearchQuery] = useState('');

    // 検索語に基づいて疾患リストをフィルタリング
    const filteredDiseases = COMMON_DISEASES.filter(d => {
        if (!diseaseSearchQuery) return true;
        const q = diseaseSearchQuery.toLowerCase();
        // かな（ひらがな）、名前（漢字）の両方で検索
        return d.name.includes(q) || d.kana.includes(q);
    });

    useEffect(() => {
        if (!isNew) {
            fetchQuestion();
        }
    }, [id]);

    const fetchQuestion = async () => {
        try {
            const res = await fetch('/api/questions');
            const questions: Question[] = await res.json();
            const q = questions.find(q => q.id === id);
            if (q) {
                setFormData(q);
                // "正解"以外の選択肢を抽出
                const dummyOptions = q.options.filter(opt => !q.correctAnswers?.includes(opt));
                setSelectedDummyOptions(dummyOptions);
            } else {
                alert('問題が見つかりません');
                router.push('/admin');
            }
        } catch (error) {
            console.error('Failed to fetch question:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        
        setIsUploading(true);
        const data = new FormData();
        // Upload into existing folder if editing, else generate new
        const folderId = isNew ? `dicom-${formData.id}` : formData.dicomFolder.replace('/', '');
        data.append('folderId', folderId);
        
        Array.from(e.target.files).forEach(file => {
            data.append('files', file);
        });

        try {
            const res = await fetch('/api/upload', {
                method: 'POST',
                body: data,
            });
            const result = await res.json();
            
            if (result.success) {
                setFormData(prev => ({
                    ...prev,
                    dicomFolder: result.folderId,
                    sliceCount: result.sliceCount,
                    keySlice: Math.floor(result.sliceCount / 2) // Default to middle slice
                }));
                alert(`アップロード成功: ${result.sliceCount}枚の画像を保存しました`);
            } else {
                alert('アップロード失敗: ' + result.error);
            }
        } catch (error) {
            console.error('Upload error:', error);
            alert('アップロード中にエラーが発生しました');
        } finally {
            setIsUploading(false);
        }
    };

    const handleAddCustomDummy = () => {
        const trimmed = customDummyInput.trim();
        if (trimmed && !selectedDummyOptions.includes(trimmed)) {
            setSelectedDummyOptions([...selectedDummyOptions, trimmed]);
            setCustomDummyInput('');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.correctAnswers || formData.correctAnswers.length === 0) {
            alert('正解（病名）を1つ以上選択してください');
            return;
        }

        setIsSaving(true);
        
        // Build final options array: Correct answers + Dummy answers
        const finalOptions = [...formData.correctAnswers, ...selectedDummyOptions];

        const finalData = { ...formData, options: finalOptions } as Question;

        try {
            // Fetch existing to append or update
            const res = await fetch('/api/questions');
            let questions: Question[] = await res.json();

            if (isNew) {
                questions.push(finalData);
            } else {
                questions = questions.map(q => q.id === id ? finalData : q);
            }

            // Save back
            await fetch('/api/questions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(questions),
            });

            router.push('/admin');
            router.refresh();
        } catch (error) {
            console.error('Save error:', error);
            alert('保存中にエラーが発生しました');
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) return <div className="p-8 text-slate-400">読み込み中...</div>;

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <Link href="/admin" className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors">
                <ArrowLeft className="w-4 h-4" />
                <span>一覧へ戻る</span>
            </Link>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 shadow-xl">
                <h2 className="text-2xl font-bold text-white mb-6">
                    {isNew ? '新しい問題の登録' : '問題の編集'}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Upload Section */}
                    <div className="p-6 bg-slate-950/50 border border-slate-800 rounded-lg">
                        <h3 className="text-lg font-medium text-slate-200 mb-4 flex items-center gap-2">
                            <Upload className="w-5 h-5 text-cyan-500" />
                            CT画像データ (DICOM)
                        </h3>
                        
                        <div className="mb-4">
                            <div className="flex items-center gap-4 text-sm text-slate-400 bg-slate-900 p-3 rounded">
                                <Info className="w-5 h-5 text-blue-400 shrink-0" />
                                <p>CDやDVDに入っている複数のDICOMファイル（拡張子なしや.dcm）を選択してください。<br/>「ファイルを選択」から複数選択するか、フォルダ内の全ファイルを指定します。</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 mb-4">
                            <input
                                type="file"
                                id="dicom-upload"
                                className="hidden"
                                multiple
                                /* @ts-ignore - non-standard attributes for folder selection */
                                webkitdirectory="true"
                                directory="true"
                                onChange={handleUpload}
                                disabled={isUploading}
                            />
                            <label 
                                htmlFor="dicom-upload"
                                className={`px-4 py-2 rounded font-medium cursor-pointer flex items-center gap-2 transition-colors ${
                                    isUploading 
                                    ? 'bg-slate-800 text-slate-500' 
                                    : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                                }`}
                            >
                                {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                                {isUploading ? 'アップロード中...' : 'DICOMファイルを選択'}
                            </label>
                            
                            {formData.dicomFolder && (
                                <div className="text-sm">
                                    <span className="text-slate-400">保存先: </span>
                                    <span className="text-emerald-400 font-mono">{formData.dicomFolder}</span>
                                    <span className="ml-4 text-slate-400">枚数: </span>
                                    <span className="text-white font-bold">{formData.sliceCount}</span>
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">キースライス番号 (1〜{formData.sliceCount || '?'})</label>
                                <input 
                                    type="number"
                                    min={1}
                                    max={formData.sliceCount || 9999}
                                    value={formData.keySlice || ''}
                                    onChange={e => setFormData({...formData, keySlice: parseInt(e.target.value)})}
                                    className="w-full bg-slate-800 border border-slate-700 rounded p-2.5 text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all"
                                />
                                <p className="text-xs text-slate-500 mt-1">病変が最も分かりやすいスライスの番号</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* 正解の入力 */}
                        <div className="bg-slate-950/50 p-6 border border-slate-800 rounded-lg">
                            <label className="block text-sm font-medium text-slate-400 mb-3">正解（病名）複数選択可 <span className="text-red-400">*</span></label>
                            
                            <div className="space-y-3">
                                {/* 検索ボックス */}
                                <input 
                                    type="text"
                                    value={diseaseSearchQuery}
                                    onChange={(e) => setDiseaseSearchQuery(e.target.value)}
                                    placeholder="🔍 病名を漢字・ひらがなで絞り込み..."
                                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all"
                                />

                                <div className="max-h-48 overflow-y-auto space-y-2 mb-4 p-3 bg-slate-900 border border-slate-800 rounded">
                                    {filteredDiseases.length === 0 && (
                                        <p className="text-xs text-slate-500 text-center py-2">該当する病名がありません</p>
                                    )}
                                    {filteredDiseases.map(d => {
                                        const dName = d.name;
                                        if (selectedDummyOptions.includes(dName)) return null; // ダミーに選ばれているものは除外
                                        
                                        const isChecked = formData.correctAnswers?.includes(dName) || false;
                                        
                                        return (
                                            <label key={dName} className="flex items-center gap-3 p-1 hover:bg-slate-800 rounded cursor-pointer transition-colors">
                                                <input 
                                                    type="checkbox"
                                                    checked={isChecked}
                                                    onChange={(e) => {
                                                        const current = formData.correctAnswers || [];
                                                        if (e.target.checked) {
                                                            setFormData({...formData, correctAnswers: [...current, dName]});
                                                        } else {
                                                            setFormData({...formData, correctAnswers: current.filter(opt => opt !== dName)});
                                                        }
                                                    }}
                                                    className="w-4 h-4 rounded border-slate-600 text-red-500 focus:ring-red-500 focus:ring-offset-slate-900"
                                                />
                                                <span className={`text-sm ${isChecked ? 'text-red-400 font-bold' : 'text-slate-300'}`}>{dName}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* ダミー選択肢の入力 */}
                        <div className="bg-slate-950/50 p-6 border border-slate-800 rounded-lg">
                            <label className="block text-sm font-medium text-slate-400 mb-3">ダミーの選択肢（複数選択可）</label>
                            
                            <div className="max-h-48 overflow-y-auto space-y-2 mb-4 p-3 bg-slate-900 border border-slate-800 rounded">
                                {filteredDiseases.length === 0 && (
                                    <p className="text-xs text-slate-500 text-center py-2">該当する病名がありません</p>
                                )}
                                {filteredDiseases.map(d => {
                                    const dName = d.name;
                                    if (formData.correctAnswers?.includes(dName)) return null; // 正解と同じものは非表示
                                    return (
                                        <label key={dName} className="flex items-center gap-3 p-1 hover:bg-slate-800 rounded cursor-pointer transition-colors">
                                            <input 
                                                type="checkbox"
                                                checked={selectedDummyOptions.includes(dName)}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setSelectedDummyOptions([...selectedDummyOptions, dName]);
                                                    } else {
                                                        setSelectedDummyOptions(selectedDummyOptions.filter(opt => opt !== dName));
                                                    }
                                                }}
                                                className="w-4 h-4 rounded border-slate-600 text-cyan-600 focus:ring-cyan-600 focus:ring-offset-slate-900"
                                            />
                                            <span className="text-slate-300 text-sm">{dName}</span>
                                        </label>
                                    );
                                })}
                            </div>

                            <div className="flex flex-col gap-2">
                                <label className="text-xs text-slate-500">自由記入の選択肢を追加:</label>
                                <div className="flex gap-2">
                                    <input 
                                        type="text"
                                        value={customDummyInput}
                                        onChange={e => setCustomDummyInput(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCustomDummy())}
                                        placeholder="その他のダミーを入力"
                                        className="flex-1 bg-slate-800 border border-slate-700 rounded p-2 text-sm text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all"
                                    />
                                    <button 
                                        type="button"
                                        onClick={handleAddCustomDummy}
                                        className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm transition-colors"
                                    >
                                        追加
                                    </button>
                                </div>
                            </div>

                            {/* 選択されたダミー一覧の表示タグ */}
                            {selectedDummyOptions.length > 0 && (
                                <div className="mt-4 flex flex-wrap gap-2">
                                    {selectedDummyOptions.map(opt => (
                                        <span key={opt} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 text-xs border border-slate-700">
                                            {opt}
                                            <button 
                                                type="button"
                                                onClick={() => setSelectedDummyOptions(selectedDummyOptions.filter(o => o !== opt))}
                                                className="text-slate-500 hover:text-red-400"
                                            >
                                                &times;
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-1">ヒント</label>
                        <input 
                            type="text"
                            value={formData.hint || ''}
                            onChange={e => setFormData({...formData, hint: e.target.value})}
                            placeholder="例: 右肺の上部に注目してください"
                            className="w-full bg-slate-800 border border-slate-700 rounded p-2.5 text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-1">解説</label>
                        <textarea 
                            rows={4}
                            value={formData.explanation || ''}
                            onChange={e => setFormData({...formData, explanation: e.target.value})}
                            placeholder="診断の根拠となる所見やポイントを記述"
                            className="w-full bg-slate-800 border border-slate-700 rounded p-2.5 text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all resize-y"
                        />
                    </div>

                    <div className="pt-4 border-t border-slate-800 flex justify-end gap-4">
                        <Link 
                            href="/admin"
                            className="px-6 py-2.5 rounded font-medium text-slate-300 hover:bg-slate-800 transition-colors"
                        >
                            キャンセル
                        </Link>
                        <button 
                            type="submit"
                            disabled={isSaving || isUploading || !formData.dicomFolder}
                            className="px-6 py-2.5 rounded font-medium bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            {isSaving ? '保存中...' : '保存する'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
