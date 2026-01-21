import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, XCircle, Loader2, AlertCircle } from 'lucide-react';

export default function FacturaUploader() {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const WEBHOOK_URL = 'http://localhost:5678/webhook-test/upload';

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(selectedFiles);
    setResult(null);
    setError(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFiles = Array.from(e.dataTransfer.files);
    setFiles(droppedFiles);
    setResult(null);
    setError(null);
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    setUploading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      files.forEach(file => {
        formData.append('files', file);
      });

      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
      setFiles([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-full mb-4">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Procesador de Facturas
          </h1>
          <p className="text-gray-600">
            Arrastra tus facturas en PDF para procesarlas automáticamente
          </p>
        </div>

        {/* Drop Zone */}
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="bg-white rounded-lg shadow-lg p-8 mb-6"
        >
          <div className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
            files.length > 0 ? 'border-indigo-400 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400'
          }`}>
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            
            <input
              type="file"
              multiple
              accept=".pdf"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
            />
            
            <label htmlFor="file-upload" className="cursor-pointer">
              <span className="text-lg font-medium text-gray-700">
                Arrastra archivos aquí o haz clic para seleccionar
              </span>
              <p className="text-sm text-gray-500 mt-2">
                Acepta archivos PDF
              </p>
            </label>

            {/* Lista de archivos seleccionados */}
            {files.length > 0 && (
              <div className="mt-6 space-y-2">
                {files.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-white px-4 py-2 rounded border border-gray-200">
                    <span className="text-sm text-gray-700 truncate">{file.name}</span>
                    <span className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Botón de subida */}
          {files.length > 0 && (
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Procesando facturas...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5 mr-2" />
                  Procesar {files.length} {files.length === 1 ? 'factura' : 'facturas'}
                </>
              )}
            </button>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start">
            <XCircle className="w-5 h-5 text-red-500 mt-0.5 mr-3 shrink-0" />
            <div>
              <h3 className="font-semibold text-red-800">Error al procesar</h3>
              <p className="text-sm text-red-600 mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Resultado */}
        {result && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center mb-4">
              <CheckCircle className="w-6 h-6 text-green-500 mr-2" />
              <h2 className="text-xl font-bold text-gray-800">
                Procesamiento Completo
              </h2>
            </div>

            {/* Resumen */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {result.summary?.total || 0}
                </div>
                <div className="text-sm text-gray-600">Total</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-green-600">
                  {result.summary?.uploaded || 0}
                </div>
                <div className="text-sm text-gray-600">Subidas</div>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {result.summary?.duplicated || 0}
                </div>
                <div className="text-sm text-gray-600">Duplicadas</div>
              </div>
            </div>

            {/* Detalle de archivos */}
            {result.files && result.files.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-700 mb-3">Detalle:</h3>
                <div className="space-y-2">
                  {result.files.map((file, idx) => (
                    <div key={idx} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded">
                      <span className="text-sm text-gray-700 truncate">{file.fileName}</span>
                      {file.status === 'uploaded' ? (
                        <span className="flex items-center text-xs text-green-600">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Subida
                        </span>
                      ) : (
                        <span className="flex items-center text-xs text-yellow-600">
                          <AlertCircle className="w-4 h-4 mr-1" />
                          Duplicada
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}