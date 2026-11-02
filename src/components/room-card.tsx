"use client";
import Image from "next/image";
import { ArrowUpRight, BedDouble, X } from "lucide-react";
import { useRef, useState } from "react";
import type { HotelRoom } from "@/data/rooms";
import { formatGhs } from "@/lib/rates";
import { Modal } from "./modal";
import { BookButton } from "./booking";

export function RoomCard({ room, index, headingLevel = 3 }: { room: HotelRoom; index: number; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const photo = room.image;
  const [photoIndex, setPhotoIndex] = useState(0);
  const photos = photo ? [{ src: photo, alt: `${room.name} at Meridian Drive Hotel`, label: "Room" }, ...(room.additionalImages ?? [])] : [];
  const selectedPhoto = photos[photoIndex] ?? photos[0];
  return <article className="room-card" data-room-id={room.id}>
    <div className="room-image">{photo ? <><Image src={photo} alt={`${room.name} at Meridian Drive Hotel`} fill sizes="(max-width: 600px) 100vw, 50vw" /><span className="image-label">Hotel photograph</span></> : <div className="room-photo-pending"><BedDouble size={42} strokeWidth={1.1} aria-hidden="true" /><span>Suite photograph coming soon</span></div>}</div>
    <div className="room-body"><p className="room-category"><span aria-hidden="true">0{index + 1}</span>{room.category}</p><Heading className="room-title">{room.name}</Heading><p>{room.description}</p><div className="room-bottom"><span className="room-rate"><strong>{formatGhs(room.nightlyRateMinor)}</strong><small> / night</small></span><button ref={trigger} onClick={() => dialog.current?.showModal()} className="room-details" aria-label={`Explore room: ${room.name}`}>Explore room<ArrowUpRight size={17} aria-hidden="true" /></button></div><BookButton room={room.name} className="room-book">Plan your stay</BookButton></div>
    <Modal className="modal room-modal" ref={dialog} aria-labelledby={`title-${room.id}`} onClose={() => { setPhotoIndex(0); trigger.current?.focus(); }} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}><button className="icon-button modal-close" aria-label="Close room details" onClick={() => dialog.current?.close()}><X /></button><div className={`room-modal-image${photos.length > 1 ? " room-modal-image--gallery" : ""}`}>{selectedPhoto ? <Image src={selectedPhoto.src} alt={selectedPhoto.alt} fill sizes="(max-width: 600px) 100vw, 600px" /> : <div className="room-photo-pending"><BedDouble size={42} aria-hidden="true" /><span>Suite photograph coming soon</span></div>}</div>{photos.length > 1 && <div className="room-photo-gallery"><div className="room-photo-picker" role="group" aria-label={`${room.name} photographs`}>{photos.map((item, position) => <button key={item.src} type="button" aria-label={`Show ${room.name} ${item.label.toLowerCase()} photo`} aria-pressed={position === photoIndex} onClick={() => setPhotoIndex(position)}><Image src={item.src} alt="" width={112} height={64} sizes="112px" /><span>{item.label}</span></button>)}</div><p className="room-photo-status" role="status">{photoIndex + 1} of {photos.length} / {selectedPhoto.label}</p></div>}<div className="room-modal-body"><p className="eyebrow">Meridian Drive Hotel · {room.kind === "suite" ? "Suite" : "Our rooms"}</p><h2 id={`title-${room.id}`}>{room.name}</h2><p>{room.detail}</p><div className="modal-room-rate"><strong>{formatGhs(room.nightlyRateMinor)}</strong><span>per night</span></div><p className="fine-print">Please confirm occupancy, availability, taxes, fees, and rate inclusions with the hotel. Booking is currently a preview.</p><BookButton room={room.name}>Plan a stay in this room</BookButton></div></Modal>
  </article>;
}
