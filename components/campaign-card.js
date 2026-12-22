import Link from "next/link";
import { ArrowUpRight, Clock3, Users } from "lucide-react";

export default function CampaignCard({ campaign }) {
  const progress = Math.min(100, Math.round((campaign.joined / campaign.target) * 100));
  return (
    <article className="campaign-card">
      <Link href={"/campaigns/" + campaign.slug} className="campaign-image-wrap">
        <img src={campaign.image} alt={campaign.name} className="campaign-image" />
        <span className="campaign-tag">{campaign.tag || "Group deal"}</span>
        <span className="campaign-image-arrow"><ArrowUpRight size={18} /></span>
      </Link>
      <div className="campaign-card-body">
        <p className="eyebrow">{campaign.category}</p>
        <h3><Link href={"/campaigns/" + campaign.slug}>{campaign.name}</Link></h3>
        <div className="campaign-price-row">
          <strong>{campaign.price}</strong>
          {campaign.oldPrice && <del>{campaign.oldPrice}</del>}
          <span>group price</span>
        </div>
        <div className="campaign-progress-meta"><span>{campaign.joined} {campaign.isLive ? "units committed" : "people joined"}</span><b>{progress}%</b></div>
        <div className="progress-track"><span style={{ width: progress + "%" }} /></div>
        <div className="campaign-card-foot">
          <span><Users size={14} /> {campaign.joined}/{campaign.target} {campaign.isLive ? "units" : "joined"}</span>
          <span><Clock3 size={14} /> {campaign.days} days left</span>
        </div>
      </div>
    </article>
  );
}
