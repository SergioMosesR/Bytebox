interface EditorPanelProps {
  id: string;
  title: string;
  value: string;
  placeholder?: string;
  readOnly?: boolean;
  actionLabel?: string;
  actionDisabled?: boolean;
  onChange?: (value: string) => void;
  onAction?: () => void;
}

export default function EditorPanel({
  id,
  title,
  value,
  placeholder,
  readOnly = false,
  actionLabel,
  actionDisabled = false,
  onChange,
  onAction,
}: EditorPanelProps) {
  return (
    <div className="editor-panel">
      <div className="editor-header">
        <label htmlFor={id}>{title}</label>

        {actionLabel && onAction && (
          <button
            className="btn btn-small"
            onClick={onAction}
            disabled={actionDisabled}
          >
            {actionLabel}
          </button>
        )}
      </div>

      <textarea
        id={id}
        className="code-editor"
        value={value}
        placeholder={placeholder}
        readOnly={readOnly}
        spellCheck={false}
        onChange={(e) => onChange?.(e.target.value)}
      />
    </div>
  );
}