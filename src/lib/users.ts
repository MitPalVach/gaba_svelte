import type { SortKey, User } from "../types";

export const roleLabels: Record<User["role"], string> = {
  admin: "Admin",
  moderator: "Moderator",
  user: "User",
};

export function getFullName(user: User) {
  return `${user.firstName} ${user.lastName}`;
}

export function getUniqueValues<T extends string>(
  users: User[],
  selector: (user: User) => T,
) {
  return Array.from(new Set(users.map(selector))).sort((a, b) =>
    a.localeCompare(b),
  );
}

export function getAverageAge(users: User[]) {
  if (users.length === 0) {
    return 0;
  }

  return Math.round(users.reduce((sum, user) => sum + user.age, 0) / users.length);
}

export function groupBy<T extends string>(
  users: User[],
  selector: (user: User) => T,
) {
  return users.reduce<Record<T, number>>(
    (groups, user) => {
      const key = selector(user);
      groups[key] = (groups[key] ?? 0) + 1;
      return groups;
    },
    {} as Record<T, number>,
  );
}

export function filterUsers(
  users: User[],
  query: string,
  role: string,
  gender: string,
  department: string,
) {
  const normalizedQuery = query.trim().toLowerCase();

  return users.filter((user) => {
    const searchable = [
      getFullName(user),
      user.email,
      user.phone,
      user.username,
      user.company.name,
      user.company.title,
      user.company.department,
      user.address.city,
      user.address.state,
      user.university,
    ]
      .join(" ")
      .toLowerCase();

    return (
      (!normalizedQuery || searchable.includes(normalizedQuery)) &&
      (!role || user.role === role) &&
      (!gender || user.gender === gender) &&
      (!department || user.company.department === department)
    );
  });
}

export function sortUsers(users: User[], sortKey: SortKey) {
  return [...users].sort((left, right) => {
    if (sortKey === "age") {
      return left.age - right.age;
    }

    if (sortKey === "department") {
      return left.company.department.localeCompare(right.company.department);
    }

    if (sortKey === "role") {
      return left.role.localeCompare(right.role);
    }

    return getFullName(left).localeCompare(getFullName(right));
  });
}
