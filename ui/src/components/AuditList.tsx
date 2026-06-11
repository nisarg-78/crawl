import type { AuditListItem } from "../types/audit";

interface Props {
    audits: AuditListItem[];
    selected?: string;
    onSelect: (id: string) => void;
}

export default function AuditList({
    audits,
    selected,
    onSelect,
}: Props) {
    return (
        <div className="list-group">
            {audits.map((audit) => (
                <button
                    type="button"
                    key={audit.id}
                    className={`list-group-item list-group-item-action ${selected === audit.id ? 'active' : ''
                        }`}
                    onClick={() => onSelect(audit.id)}
                >
                    <div className="fw-bold text-break">
                        {audit.url}
                    </div>

                    <small>{audit.status}</small>
                </button>
            ))}
        </div>
    );
}