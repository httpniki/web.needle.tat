import TattooProject, { TattooProjectObject } from './TattooProject'
import { SessionStatus } from './TattooSession'

export interface ICustomer {
   id: number
   name: string
   username?: string
   phone_number: string
   email?: string
   tattooProjects: TattooProject[]
   blacklist: boolean
   created_at: Date
   clone(): Customer
   toObject(): CustomerObject
   sessionsCount: number
   projectCount: number
   nextSessionDate: Date | undefined
}

export interface CustomerObject {
   id: number
   name: string
   username?: string
   phone_number: string
   email?: string
   tattooProjects: TattooProjectObject[]
   blacklist: boolean
   created_at: Date
}

type CustomerConstructor = {
   id: number
   name: string
   username?: string
   phone_number: string
   email?: string
   tattooProjects: TattooProject[]
   blacklist?: boolean
   created_at?: Date
}

export default class Customer implements ICustomer {
   private _id!: number
   private _name!: string
   private _username?: string
   private _phone_number!: string
   private _email?: string;
   private _tattooProjects: TattooProject[] = []
   private _blacklist: boolean = false
   private _created_at: Date = new Date()

   constructor(props?: CustomerConstructor) {
      if (props?.id) this._id = props.id;
      if (props?.name) this._name = props.name;
      if (props?.username) this._username = props.username;
      if (props?.phone_number) this._phone_number = props.phone_number;
      if (props?.email) this._email = props.email;
      if (props?.tattooProjects) this._tattooProjects = props.tattooProjects
      if (typeof props?.blacklist === 'boolean') this._blacklist = props.blacklist
      if (props?.created_at) this.created_at = props.created_at
   }

   public get id(): number { return this._id; }
   public set id(value: number) { this._id = value; }

   public get name(): string { return this._name; }
   public set name(value: string) { this._name = value; }

   public get username(): string | undefined { return this._username; }
   public set username(value: string | undefined) { this._username = value; }

   public get phone_number(): string { return this._phone_number; }
   public set phone_number(value: string) { this._phone_number = value; }

   public get email(): string | undefined { return this._email; }
   public set email(value: string | undefined) { this._email = value; }

   public get tattooProjects(): TattooProject[] { return this._tattooProjects; }
   public set tattooProjects(value: TattooProject[]) { this._tattooProjects = value; }

   public get blacklist(): boolean { return this._blacklist; }
   public set blacklist(value: boolean) { this._blacklist = value; }

   public get created_at(): Date { return this._created_at; }
   public set created_at(value: Date) { this._created_at = new Date(value); }

   public get sessionsCount(): number {
      return this._tattooProjects.reduce((acc, p) => acc + p.sessions.length, 0)
   }

   public get projectCount(): number {
      return this._tattooProjects.length
   }

   public get nextSessionDate(): Date | undefined {
      return this._tattooProjects
         .flatMap((project) => project.sessions)
         .filter((session) => session.status === SessionStatus.PENDING && session.canceled === false)
         .sort((a, b) => a.starts_at.getTime() - b.starts_at.getTime())[0]?.starts_at
   }

   public clone(): Customer {
      const copy = new Customer();
      copy.id = this._id;
      copy.name = this._name;
      copy.username = this._username;
      copy.phone_number = this._phone_number;
      copy.email = this._email;
      copy.blacklist = this._blacklist;
      copy.created_at = this._created_at;
      copy.tattooProjects = this._tattooProjects.map((p) => p.clone());
      return copy;
   }

   public toObject(): CustomerObject {
      return {
         id: this._id,
         name: this._name,
         username: this._username,
         phone_number: this._phone_number,
         email: this._email,
         tattooProjects: this._tattooProjects.map((p) => p.toObject()),
         blacklist: this._blacklist,
         created_at: this._created_at
      }
   }
}
