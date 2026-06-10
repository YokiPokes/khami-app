'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function DocumentsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [documents, setDocuments] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth');
        return;
      }
      setUser(user);
      loadDocuments(user.id);
    };

    getUser();
  }, [router]);

  const loadDocuments = async (userId: string) => {
    const { data } = await supabase
      .from('user_documents')
      .select('*')
      .eq('user_id', userId);
    
    if (data) setDocuments(data);
    setLoading(false);
  };

  const uploadDocument = async (documentType: string, file: File) => {
    if (!user) return;

    setUploading(true);
    
    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}/${documentType}_${Date.now()}.${fileExt}`;
    const filePath = fileName;

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('user-documents')
      .upload(filePath, file);

    if (uploadError) {
      alert('Upload failed: ' + uploadError.message);
      setUploading(false);
      return;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('user-documents')
      .getPublicUrl(filePath);

    // Save to database
    const { error: dbError } = await supabase
      .from('user_documents')
      .insert({
        user_id: user.id,
        document_type: documentType,
        file_url: publicUrl,
        verification_status: 'pending'
      });

    if (dbError) {
      alert('Failed to save document: ' + dbError.message);
    } else {
      alert('Document uploaded successfully');
      loadDocuments(user.id);
    }
    
    setUploading(false);
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'verified': return 'bg-green-100 text-green-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-600 text-white p-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold">Upload Documents</h1>
          <p className="text-sm">Khami requires verification documents</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">Required Documents</h2>
          <p className="text-gray-600 mb-6">Please upload the following documents for verification</p>

          <div className="space-y-6">
            {/* ID Document */}
            <div className="border rounded-lg p-4">
              <h3 className="font-bold mb-2">ID Copy / Passport</h3>
              <p className="text-sm text-gray-600 mb-3">Clear photo of your ID or passport</p>
              
              {documents.find(d => d.document_type === 'id_copy') ? (
                <div>
                  <span className={`inline-block px-2 py-1 rounded text-sm ${getStatusBadge(documents.find(d => d.document_type === 'id_copy').verification_status)}`}>
                    {documents.find(d => d.document_type === 'id_copy').verification_status}
                  </span>
                </div>
              ) : (
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => {
                    if (e.target.files?.[0]) uploadDocument('id_copy', e.target.files[0]);
                  }}
                  disabled={uploading}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                />
              )}
            </div>

            {/* Proof of Residence */}
            <div className="border rounded-lg p-4">
              <h3 className="font-bold mb-2">Proof of Residence</h3>
              <p className="text-sm text-gray-600 mb-3">Utility bill, bank statement, or lease agreement (dated within 3 months)</p>
              
              {documents.find(d => d.document_type === 'proof_of_residence') ? (
                <div>
                  <span className={`inline-block px-2 py-1 rounded text-sm ${getStatusBadge(documents.find(d => d.document_type === 'proof_of_residence').verification_status)}`}>
                    {documents.find(d => d.document_type === 'proof_of_residence').verification_status}
                  </span>
                </div>
              ) : (
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => {
                    if (e.target.files?.[0]) uploadDocument('proof_of_residence', e.target.files[0]);
                  }}
                  disabled={uploading}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                />
              )}
            </div>

            {/* Bank Statement */}
            <div className="border rounded-lg p-4">
              <h3 className="font-bold mb-2">Bank Statement (Optional)</h3>
              <p className="text-sm text-gray-600 mb-3">For enhanced verification</p>
              
              {documents.find(d => d.document_type === 'bank_statement') ? (
                <div>
                  <span className={`inline-block px-2 py-1 rounded text-sm ${getStatusBadge(documents.find(d => d.document_type === 'bank_statement').verification_status)}`}>
                    {documents.find(d => d.document_type === 'bank_statement').verification_status}
                  </span>
                </div>
              ) : (
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => {
                    if (e.target.files?.[0]) uploadDocument('bank_statement', e.target.files[0]);
                  }}
                  disabled={uploading}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                />
              )}
            </div>
          </div>

          {uploading && (
            <div className="mt-4 text-center text-gray-600">
              Uploading... Please wait
            </div>
          )}

          <button
            onClick={() => router.push('/dashboard')}
            className="mt-6 w-full bg-green-600 text-white p-3 rounded hover:bg-green-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}