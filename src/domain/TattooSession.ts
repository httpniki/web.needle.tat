import { addHours, addMilliseconds, differenceInMilliseconds, startOfDay, startOfHour } from 'date-fns';

import DomainException from '@/utils/exceptions/domain-exception';

export enum SessionStatus {
   PENDING = 'PENDING',
   IN_PROGRESS = 'IN_PROGRESS',
   SUCCESS = 'SUCCESS'
}

export enum Currency {
   ARS = 'ARS',
   USD = 'USD',
   EUR = 'EUR'
}

export interface ITattooSession {
   id: number
   artist_id: string
   starts_at: Date
   ends_at: Date
   observations: string
   booking_fee: number
   status: SessionStatus
   canceled: boolean
   price: number
   currency: Currency
   clone(): TattooSession
   toObject(): TattooSessionObject
}

export interface TattooSessionObject {
   id: number
   artist_id: string
   starts_at: Date
   ends_at: Date
   observations: string
   booking_fee: number
   status: SessionStatus
   canceled: boolean
   price: number
   currency: Currency
}

type TattooSessionConsturctor = {
   id: number,
   artist_id?: string,
   starts_at: Date,
   ends_at: Date,
   price: number,
   currency?: Currency,
   status?: SessionStatus,
   canceled?: boolean,
   booking_fee?: number,
   observations?: string
}

export default class TattooSession implements ITattooSession {
   private _id: number = 0;
   private _artist_id: string = '';
   private _starts_at: Date = startOfHour(new Date());
   private _ends_at: Date = addHours(this._starts_at, 1);
   private _observations: string = '';
   private _status: SessionStatus = SessionStatus.PENDING;
   private _canceled: boolean = false;
   private _price: number = 0;
   private _booking_fee: number = 0;
   private _currency: Currency = Currency.ARS;

   constructor(props?: TattooSessionConsturctor) {
      if (!props) return
      this._id = props.id;
      if (props.artist_id) this.artist_id = props.artist_id;
      if (props.status) this._status = props.status;
      if (typeof props.canceled === 'boolean') this._canceled = props.canceled;
      if (props.currency) this._currency = props.currency;
      if (typeof props.observations === 'string') this._observations = props.observations;
      if (typeof props.booking_fee === 'number') this._booking_fee = props.booking_fee;
      this._starts_at = new Date(props.starts_at);
      this._ends_at = new Date(props.ends_at);
      this._price = props.price;
   }

   public get artist_id(): string { return this._artist_id; }
   public set artist_id(value: string) {
      const id = value.trim()
      if (!id) throw new DomainException('artist_id', 'La sesión debe tener un tatuador asociado')

      this._artist_id = id
   }

   public get starts_at(): Date { return this._starts_at; }
   public set starts_at(value: Date) {
      const durationInMs = differenceInMilliseconds(this._ends_at, this._starts_at)
      const newEndsAt = addMilliseconds(value, durationInMs)

      this._starts_at = value
      this._ends_at = newEndsAt
   }

   public get ends_at(): Date { return this._ends_at; }
   public set ends_at(value: Date) {
      if (value.getTime() < this._starts_at.getTime()) throw new DomainException('ends_at', 'La hora de finalización no puede ser anterior a la de inicio')
      this._ends_at = value
   }

   public get observations(): string { return this._observations; }
   public set observations(value: string) { this._observations = value; }

   public get status(): SessionStatus { return this._status; }
   public set status(value: SessionStatus) { this._status = value; }

   public get canceled(): boolean { return this._canceled; }
   public set canceled(value: boolean) { this._canceled = value; }

   public get price(): number { return this._price; }
   public set price(value: number) { this._price = value; }

   public get booking_fee(): number { return this._booking_fee; }
   public set booking_fee(value: number) { this._booking_fee = value; }

   public get currency(): Currency { return this._currency; }
   public set currency(value: Currency) { this._currency = value; }

   public get id(): number { return this._id; }
   public set id(value: number) { this._id = value; }

   public clone(): TattooSession {
      const copy = new TattooSession({
         id: this._id,
         artist_id: this._artist_id,
         starts_at: this._starts_at,
         ends_at: this._ends_at,
         observations: this._observations,
         status: this._status,
         canceled: this._canceled,
         price: this._price,
         currency: this._currency,
         booking_fee: this._booking_fee
      });

      return copy;
   }

   public toObject(): TattooSessionObject {
      return {
         id: this._id,
         artist_id: this._artist_id,
         starts_at: this._starts_at,
         ends_at: this._ends_at,
         observations: this._observations,
         status: this._status,
         canceled: this._canceled,
         price: this._price,
         currency: this._currency,
         booking_fee: this._booking_fee
      }
   }
}

export function sortSessionsByProximity(sessions: TattooSession[]): TattooSession[] {
   const today = startOfDay(new Date()).getTime()

   return [...sessions].sort((a, b) => {
      const aStartsAt = a.starts_at.getTime()
      const bStartsAt = b.starts_at.getTime()
      const aIsPast = aStartsAt < today
      const bIsPast = bStartsAt < today

      if (aIsPast !== bIsPast) return aIsPast ? -1 : 1
      if (aIsPast === true) return bStartsAt - aStartsAt

      return aStartsAt - bStartsAt
   })
}
