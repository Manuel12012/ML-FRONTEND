import { useState } from "react";
import { AlertCircle, FolderPlus, Save, X } from "lucide-react";
import { createProject } from "../services/api";

const INITIAL_FORM = {
  project_code: "",
  erp_id: "",
  region: "",
  service_line: "",
  pm_code: "",
  sys_node: "",
  planned_days: "",
  budget_pen: "",
  kloc: "",
  revenue_pen: "",
  profit_pen: "",
};

const IDENTIFICATION_FIELDS = [
  { name: "project_code", label: "Código de proyecto", placeholder: "Código único del proyecto", required: true },
  { name: "erp_id", label: "ID de ERP", placeholder: "Opcional" },
  { name: "region", label: "Región", placeholder: "Región del proyecto", required: true },
  { name: "service_line", label: "Línea de servicio", placeholder: "Tipo de servicio", required: true },
  { name: "pm_code", label: "Código del responsable (PM)", placeholder: "Código del responsable", required: true },
  { name: "sys_node", label: "Nodo del sistema (SYS_NODE)", placeholder: "Nodo del sistema", required: true },
];

const PLANNING_FIELDS = [
  { name: "planned_days", label: "Días planificados", required: true, min: "1", step: "1" },
  { name: "budget_pen", label: "Presupuesto (S/)", required: true, min: "0.01", step: "0.01" },
  { name: "kloc", label: "Tamaño estimado (KLOC)", required: true, min: "0.001", step: "0.001" },
  { name: "revenue_pen", label: "Ingresos (S/)", min: "0", step: "0.01" },
  { name: "profit_pen", label: "Ganancia (S/)", step: "0.01" },
];

function FormField({ field, value, onChange, suggestions = [] }) {
  const isNumber = Object.hasOwn(field, "step");
  const listId = `${field.name}-suggestions`;

  return (
    <label className="block text-sm font-medium text-slate-700">
      {field.label}
      {field.required && <span className="ml-1 text-red-500">*</span>}
      <input
        name={field.name}
        type={isNumber ? "number" : "text"}
        value={value}
        onChange={(event) => onChange(field.name, event.target.value)}
        required={Boolean(field.required)}
        min={field.min}
        step={field.step}
        list={!isNumber && suggestions.length ? listId : undefined}
        placeholder={field.placeholder || "Opcional"}
        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
      />
      {!isNumber && suggestions.length > 0 && (
        <datalist id={listId}>
          {suggestions.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
      )}
    </label>
  );
}

export default function CreateProjectModal({ projects, onClose, onCreated }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    if (error) setError("");
  }

  function getSuggestions(name) {
    return [...new Set(projects.map((project) => project[name]).filter(Boolean))].sort();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const requiredTexts = ["project_code", "region", "service_line", "pm_code", "sys_node"];
    if (requiredTexts.some((name) => !form[name].trim())) {
      setError("Completa los campos obligatorios de identificación.");
      return;
    }

    const plannedDays = Number(form.planned_days);
    const budget = Number(form.budget_pen);
    const kloc = Number(form.kloc);

    if (!Number.isInteger(plannedDays) || plannedDays <= 0 || budget <= 0 || kloc <= 0) {
      setError("Los días planificados, el presupuesto y KLOC deben ser mayores que cero.");
      return;
    }

    const optionalNumber = (value) => (value.trim() === "" ? null : Number(value));
    const revenue = optionalNumber(form.revenue_pen);
    const profit = optionalNumber(form.profit_pen);
    if ((revenue !== null && (!Number.isFinite(revenue) || revenue < 0)) ||
        (profit !== null && !Number.isFinite(profit))) {
      setError("Revisa los importes opcionales ingresados.");
      return;
    }

    const payload = {
      project_code: form.project_code.trim(),
      erp_id: form.erp_id.trim() || null,
      region: form.region.trim(),
      service_line: form.service_line.trim(),
      pm_code: form.pm_code.trim(),
      sys_node: form.sys_node.trim(),
      planned_days: plannedDays,
      budget_pen: budget,
      kloc,
      revenue_pen: revenue,
      profit_pen: profit,
    };

    try {
      setSaving(true);
      setError("");
      const newProject = await createProject(payload);
      onCreated(newProject);
    } catch (err) {
      setError(err.message || "No se pudo registrar el proyecto.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 py-6"
      role="presentation"
      onKeyDown={(event) => {
        if (event.key === "Escape" && !saving) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-project-title"
        className="flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <FolderPlus size={23} />
            </div>
            <div>
              <h2 id="create-project-title" className="text-xl font-bold text-slate-900">
                Agregar proyecto
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Registra la información inicial para realizar predicciones.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Cerrar formulario"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5">
          <div className="space-y-5">
            <section>
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">
                Identificación del proyecto
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {IDENTIFICATION_FIELDS.map((field) => (
                  <FormField
                    key={field.name}
                    field={field}
                    value={form[field.name]}
                    onChange={updateField}
                    suggestions={getSuggestions(field.name)}
                  />
                ))}
              </div>
            </section>

            <section>
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">
                Planificación y presupuesto
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {PLANNING_FIELDS.map((field) => (
                  <FormField
                    key={field.name}
                    field={field}
                    value={form[field.name]}
                    onChange={updateField}
                  />
                ))}
              </div>
            </section>

            <p className="rounded-xl bg-blue-50 p-3 text-xs leading-5 text-blue-800">
              Los días reales, el costo real y los defectos se ingresan después,
              desde «Registrar resultado», cuando el proyecto finalice.
            </p>

            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
            >
              <Save size={17} />
              {saving ? "Guardando..." : "Guardar proyecto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
