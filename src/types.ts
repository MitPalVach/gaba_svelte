export type UserRole = "admin" | "moderator" | "user";

export type User = {
  id: number;
  firstName: string;
  lastName: string;
  age: number;
  gender: string;
  email: string;
  phone: string;
  username: string;
  birthDate: string;
  image: string;
  bloodGroup: string;
  height: number;
  weight: number;
  eyeColor: string;
  hair: {
    color: string;
    type: string;
  };
  address: {
    address: string;
    city: string;
    state: string;
    stateCode: string;
    country: string;
  };
  university: string;
  company: {
    department: string;
    name: string;
    title: string;
  };
  role: UserRole;
};

export type UsersResponse = {
  users: User[];
  total: number;
  skip: number;
  limit: number;
};

export type SortKey = "name" | "age" | "department" | "role";
