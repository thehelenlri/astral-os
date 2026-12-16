import {useLanguage} from "./i18n";
import {usePersianText} from "../translate";
import {cachedNASA, preloadNASA} from "../media-cache";
// ASTRAL_ARCHIVE_V43
import {useEffect,useState} from "react";

type Item={
  data:{nasa_id:string;title:string;description:string;date_created:string}[];
  links?:{href:string}[];
};

export default function Archive({query}:{query:string}){
  const [type,T]=useState("image");
  const [items,I]=useState<Item[]>([]);
  const [index,N]=useState(0);
  const [video,V]=useState("");
  const [status,S]=useState("CONNECTING");

  useEffect(()=>{
    const controller=new AbortController();

    I([]);
    N(0);
    S("CONNECTING TO NASA");

    cachedNASA("https://images-api.nasa.gov/search?"+new URLSearchParams({
      q:query,
      media_type:type,
      page_size:"24"
    }),controller.signal)
      .then(d=>{
        I(d.collection.items);
        S(d.collection.items.length?"ARCHIVE ONLINE":"NO RESULTS");
      })
      .catch(()=>{
        if(!controller.signal.aborted)S("NASA CONNECTION UNAVAILABLE");
      });

    return ()=>controller.abort();
  },[query,type]);

    const item=items[index];

  const {language,t}=useLanguage();
  const fa=language==="fa";

  const title=usePersianText(item?.data[0]?.title || "",fa);
  const description=usePersianText(item?.data[0]?.description || "",fa);

  const statuses: Record<string,string> = {
    "CONNECTING": "در حال اتصال",
    "CONNECTING TO NASA": "در حال اتصال به ناسا",
    "ARCHIVE ONLINE": "آرشیو آنلاین",
    "NO RESULTS": "نتیجه ای پیدا نشد",
    "NASA CONNECTION UNAVAILABLE": "ارتباط با ناسا قطع است"
  };

  useEffect(()=>{
    if(items.length<2)return;

    const timer=setTimeout(()=>{
      preloadNASA(items[(index+1)%items.length]?.links?.[0]?.href);
      preloadNASA(items[(index-1+items.length)%items.length]?.links?.[0]?.href);
    },500);

    return ()=>clearTimeout(timer);
  },[items,index]);
  const id=item?.data[0]?.nasa_id;

  useEffect(()=>{
    V("");
    if(type!=="video" || !id)return;

    const controller=new AbortController();

    fetch("https://images-api.nasa.gov/asset/"+encodeURIComponent(id),{
      signal:controller.signal
    })
      .then(r=>r.json())
      .then(d=>{
        const urls:string[]=d.collection.items.map((x:{href:string})=>x.href);
        V(urls.find(x=>/~medium\.mp4$/i.test(x)) ||
          urls.find(x=>/\.mp4$/i.test(x)) || "");
      })
      .catch(()=>{});

    return ()=>controller.abort();
  },[id,type]);

  return <div className="v4-archive">
    <div className="v4-controls">
      <button onClick={()=>T("image")}>{t("PHOTO")}</button>
      <button onClick={()=>T("video")}>{t("VIDEO")}</button>
      <span>{fa ? statuses[status] || status : status}</span>
    </div>

    {item && <>
      {type==="image" ?
        <img decoding="async" loading="eager" src={item.links?.[0]?.href} alt={item.data[0].title}/> :
        video ? <video key={video} src={video} controls playsInline/> :
        <p>{fa ? "در حال دریافت ویدیو یا عدم دسترسی" : "VIDEO LOADING / UNAVAILABLE"}</p>}

      <h3>{title}</h3>
      <small>{item.data[0].date_created}</small>
      <p className="v4-description">{description}</p>

      <div className="v4-controls">
        <button onClick={()=>N(i=>(i+items.length-1)%items.length)}>{t("PREV")}</button>
        <span>{index+1} / {items.length}</span>
        <button onClick={()=>N(i=>(i+1)%items.length)}>{t("NEXT")}</button>
        <a href={"https://images.nasa.gov/details/"+encodeURIComponent(id)}
          target="_blank" rel="noreferrer">{t("SOURCE")}</a>
      </div>
    </>}
  </div>;
}
