import React, { useState } from 'react';

interface WebhookConfigProps {
  webhookUrl: string;
  onWebhookUrlChange: (url: string) => void;
}

const WebhookConfig: React.FC<WebhookConfigProps> = ({ webhookUrl, onWebhookUrlChange }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempUrl, setTempUrl] = useState(webhookUrl);

  const handleSave = () => {
    onWebhookUrlChange(tempUrl);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempUrl(webhookUrl);
    setIsEditing(false);
  };

  return (
    <div className="webhook-config">
      <h3>Configuração do Webhook</h3>
      {isEditing ? (
        <div className="webhook-edit">
          <input
            type="url"
            value={tempUrl}
            onChange={(e) => setTempUrl(e.target.value)}
            placeholder="https://seu-webhook.com/endpoint"
            className="webhook-input"
          />
          <div className="webhook-actions">
            <button onClick={handleSave} className="save-button">
              Salvar
            </button>
            <button onClick={handleCancel} className="cancel-button">
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <div className="webhook-display">
          <span className="webhook-url">{webhookUrl || 'Nenhuma URL configurada'}</span>
          <button onClick={() => setIsEditing(true)} className="edit-button">
            Editar
          </button>
        </div>
      )}
    </div>
  );
};

export default WebhookConfig; 