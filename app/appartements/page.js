import Link from 'next/link';
import {requireStaff} from '../../lib/auth';
import {query} from '../../lib/db.mjs';
import {money} from '../../lib/security.mjs';
import {saveProperty,updatePropertyManagement,deleteProperty} from '../actions';
import {Header,Input,Select,Messages,Empty} from '../components';
function ManagementFields({property}){
 return <>
  <Input label="Nom du propriétaire" name="owner_name" defaultValue={property?.owner_name??''} maxLength={120} required={false}/>
  <label className="checkbox-label"><input name="managed_by_fabi" type="checkbox" value="1" defaultChecked={property?.managed_by_fabi??false}/> Géré par FABI Conciergerie</label>
 </>;
}

export default async function Properties({searchParams}){const user=await requireStaff(),params=await searchParams;const {rows}=await query('SELECT * FROM properties ORDER BY name LIMIT 200');return <><Header eyebrow="GESTION IMMOBILIÈRE" title="Vos appartements" description="Les informations essentielles de chaque bien, au même endroit."/><Messages params={params}/><section className="panel"><h2>Les appartements</h2>{rows.length?<div className="property-grid">{rows.map(p=><article className="property" key={p.id}><div className="property-cover">{p.category}<span>{p.reference}</span></div><div><span className="pill">{p.status}</span><h2>{p.name}</h2><p>{p.neighborhood} · {p.bedrooms===null?'Chambres à renseigner':p.bedrooms+' chambre(s)'}</p>{user.role!=='employee'&&<b>{p.nightly===null?'Tarif à renseigner':money(p.nightly)} {p.nightly!==null&&<small>/ nuit</small>}</b>}<p>Propriétaire {p.owner_name||'à renseigner'}</p>
 {p.managed_by_fabi&&<p>Géré par FABI Conciergerie</p>}
 {user.role!=='employee'&&<details className="form-options"><summary>Modifier le propriétaire et la gestion</summary>
  <form action={updatePropertyManagement} className="grid-form">
   <input type="hidden" name="property_id" value={p.id}/>
   <ManagementFields property={p}/>
   <button>Enregistrer la gestion</button>
  </form>
 </details>}
 {user.role==='admin'&&!user.integration_id&&<details className="form-options">
  <summary>Supprimer l’appartement</summary>
  <p>La suppression de « {p.name} » est définitive.</p>
  <form action={deleteProperty}>
   <input type="hidden" name="property_id" value={p.id}/>
   <button type="submit">Confirmer la suppression</button>
  </form>
 </details>}
 {user.role!=='employee'&&<p><Link href={'/finances?bien='+p.id}>Voir les recettes et charges →</Link></p>}</div></article>)}</div>:<Empty text="Les responsables peuvent ajouter les biens et leurs tarifs réels."/>}<p className="muted">Affichage limité aux 200 premiers appartements.</p></section>{user.role!=='employee'&&<section className="panel"><h2>Ajouter un appartement</h2><form action={saveProperty} className="grid-form"><Input label="Référence unique" name="reference" maxLength={40}/><Input label="Nom de l’appartement" name="name" maxLength={120}/><Input label="Quartier / résidence" name="neighborhood" maxLength={120}/><Input label="Catégorie (F2, F3…)" name="category" maxLength={20}/><Input label="Nombre de chambres" name="bedrooms" type="number" min={0} max={30} step={1}/><Input label="Prix par nuit (FCFA)" name="nightly" type="number" min={0} max={1000000000} step={1}/><Select label="État du bien" name="status" options={['Disponible','Maintenance','Inactive']}/><ManagementFields/><button>Enregistrer l’appartement</button></form></section>}</>}
