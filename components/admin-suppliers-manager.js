"use client";

import { useEffect, useState } from "react";
import { Archive, Plus, RotateCcw, Save, Users } from "lucide-react";

const empty = { name: "", country: "China", contactName: "", email: "", phone: "", website: "", notes: "" };
export default function AdminSuppliersManager() {
  const [suppliers,setSuppliers]=useState([]),[form,setForm]=useState(empty),[editing,setEditing]=useState(""),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[message,setMessage]=useState("");
  async function load(){setLoading(true);try{const r=await fetch("/api/admin/suppliers",{cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error);setSuppliers(d.suppliers||[]);}catch(e){setError(e.message||"Could not load suppliers.");}finally{setLoading(false);}}
  useEffect(()=>{load();},[]);
  function change(k,v){setForm(p=>({...p,[k]:v}));}
  function startEdit(s){setEditing(s._id);setForm({name:s.name,country:s.country,contactName:s.contactName||"",email:s.email||"",phone:s.phone||"",website:s.website||"",notes:s.notes||""});setMessage("");}
  async function submit(e){e.preventDefault();setBusy(true);setError("");setMessage("");try{const r=await fetch("/api/admin/suppliers",{method:editing?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(editing?{...form,supplierId:editing}:{...form})});const d=await r.json();if(!r.ok)throw new Error(d.error);setForm(empty);setEditing("");setMessage(editing?"Supplier updated.":"Supplier added.");await load();}catch(e){setError(e.message);}finally{setBusy(false);}}
  async function archive(s){if(!window.confirm((s.status==="active"?"Archive ":"Restore ")+s.name+"?"))return;setBusy(true);setError("");try{const r=await fetch("/api/admin/suppliers",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({supplierId:s._id,action:s.status==="active"?"archive":"restore"})});const d=await r.json();if(!r.ok)throw new Error(d.error);await load();}catch(e){setError(e.message);}finally{setBusy(false);}}
  return <div className="supplier-workspace">
    <form className="admin-form supplier-form" onSubmit={submit}>
      <div className="admin-table-heading"><h2>{editing?"Edit supplier":"Add a supplier"}</h2><span>Supplier directory</span></div>
      <div className="admin-form-row"><label>Supplier / company name<input required minLength="2" maxLength="120" value={form.name} onChange={e=>change("name",e.target.value)}/></label><label>Country<input required value={form.country} onChange={e=>change("country",e.target.value)}/></label></div>
      <div className="admin-form-row"><label>Contact person<input value={form.contactName} onChange={e=>change("contactName",e.target.value)}/></label><label>Email<input type="email" value={form.email} onChange={e=>change("email",e.target.value)}/></label><label>Phone / WhatsApp<input value={form.phone} onChange={e=>change("phone",e.target.value)}/></label></div>
      <label>Website<input type="url" placeholder="https://" value={form.website} onChange={e=>change("website",e.target.value)}/></label>
      <label>Notes<textarea rows="3" value={form.notes} onChange={e=>change("notes",e.target.value)}/></label>
      {error&&<p className="orders-error" role="alert">{error}</p>}{message&&<p className="join-success">{message}</p>}
      <div className="admin-form-actions">{editing&&<button type="button" className="button-secondary" onClick={()=>{setEditing("");setForm(empty);}}>Cancel edit</button>}<button className="button-primary" disabled={busy}><Plus size={15}/>{busy?"Saving…":editing?"Save changes":"Add supplier"}</button></div>
    </form>
    <section className="admin-table-panel supplier-list-panel"><div className="admin-table-heading"><h2>Supplier directory</h2><span>{suppliers.length} records</span></div>
      {loading?<div className="orders-loading">Loading suppliers…</div>:!suppliers.length?<div className="admin-empty"><Users/><h3>No suppliers yet</h3><p>Add your first supplier to prepare a purchase order.</p></div>:<div className="supplier-list">{suppliers.map(s=><article className="supplier-row" key={s._id}><div className="supplier-main"><strong>{s.name}</strong><span>{s.country}{s.contactName?" · "+s.contactName:""}</span><small>{[s.email,s.phone].filter(Boolean).join(" · ")||"No contact details"}</small>{s.website&&<a href={s.website} target="_blank" rel="noreferrer">{s.website}</a>}</div><span className={"admin-status "+(s.status==="active"?"status-published":"status-cancelled")}>{s.status}</span><div className="supplier-actions"><button onClick={()=>startEdit(s)} disabled={busy}>Edit</button><button onClick={()=>archive(s)} disabled={busy}>{s.status==="active"?<><Archive size={13}/> Archive</>:<><RotateCcw size={13}/> Restore</>}</button></div></article>)}</div>}
    </section>
  </div>;
}
