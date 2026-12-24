"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { parseReaisToCents } from "@/lib/currency";

export function DiscountRuleForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("PERCENTAGE");
  const [value, setValue] = useState("10");
  const [minQuantity, setMinQuantity] = useState("2");
  const [submitting, setSubmitting] = useState(false);

  const isMoneyValue = type !== "PERCENTAGE";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const finalValue = isMoneyValue ? parseReaisToCents(value) : Number(value.replace(",", "."));
    await fetch("/api/admin/discount-rules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, type, value: finalValue, minQuantity }),
    });
    setName("");
    setDescription("");
    setValue("10");
    setMinQuantity("2");
    setSubmitting(false);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 rounded-2xl border border-wine-900/10 bg-white p-6 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="label">Nome da regra</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div className="sm:col-span-2">
        <label className="label">Descrição</label>
        <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div>
        <label className="label">Tipo de desconto</label>
        <select
          className="input"
          value={type}
          onChange={(e) => {
            const newType = e.target.value;
            setType(newType);
            setValue(newType === "PERCENTAGE" ? "10" : "0,00");
          }}
        >
          <option value="PERCENTAGE">Percentual (%)</option>
          <option value="FIXED_AMOUNT">Valor fixo (R$)</option>
          <option value="FIXED_PRICE">Preço fechado do kit (R$)</option>
        </select>
      </div>
      <div>
        <label className="label">{isMoneyValue ? "Valor (R$)" : "Valor (%)"}</label>
        <input
          className="input"
          type="text"
          inputMode="decimal"
          placeholder={isMoneyValue ? "0,00" : "10"}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={(e) => e.target.select()}
          required
        />
      </div>
      <div>
        <label className="label">Quantidade mínima de itens</label>
        <input className="input" type="number" min={1} value={minQuantity} onChange={(e) => setMinQuantity(e.target.value)} />
      </div>
      <div className="sm:col-span-2">
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? "Salvando..." : "Criar regra de desconto"}
        </button>
      </div>
    </form>
  );
}
