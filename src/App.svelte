<script lang="ts">
  import usersData from "../users.json";
  import {
    filterUsers,
    getAverageAge,
    getFullName,
    getUniqueValues,
    groupBy,
    roleLabels,
    sortUsers,
  } from "./lib/users";
  import type { SortKey, User, UsersResponse } from "./types";

  const data = usersData as UsersResponse;
  const allUsers = data.users;

  const roleTone: Record<User["role"], string> = {
    admin: "danger",
    moderator: "warning",
    user: "neutral",
  };

  let query = "";
  let role = "";
  let gender = "";
  let department = "";
  let sortKey: SortKey = "name";
  let selectedUserId = allUsers[0]?.id;

  const departments = getUniqueValues(allUsers, (user) => user.company.department);
  const genders = getUniqueValues(allUsers, (user) => user.gender);
  const roles = getUniqueValues(allUsers, (user) => user.role);
  const roleStats = groupBy(allUsers, (user) => user.role);
  const departmentStats = Object.entries(
    groupBy(allUsers, (user) => user.company.department),
  ).sort((left, right) => right[1] - left[1]);
  const cityCount = getUniqueValues(allUsers, (user) => user.address.city).length;

  $: visibleUsers = sortUsers(
    filterUsers(allUsers, query, role, gender, department),
    sortKey,
  );
  $: selectedUser =
    visibleUsers.find((user) => user.id === selectedUserId) ?? visibleUsers[0];
</script>

<main class="app">
  <section class="hero">
    <div>
      <p class="eyebrow">Svelte Users Dashboard</p>
      <h1>Команда из DummyJSON под рукой</h1>
      <p class="heroText">
        Быстрый обзор ролей, отделов и профилей пользователей без показа
        чувствительных полей вроде паролей, SSN и банковских карт.
      </p>
    </div>

    <div class="heroCard">
      <span>Источник</span>
      <strong>{data.total} users</strong>
      <small>
        В демо загружены первые {data.limit} записей из локального `users.json`.
      </small>
    </div>
  </section>

  <section class="statsGrid" aria-label="Dashboard summary">
    <article class="statCard">
      <span>На экране</span>
      <strong>{visibleUsers.length}</strong>
      <small>по текущим фильтрам</small>
    </article>
    <article class="statCard">
      <span>Средний возраст</span>
      <strong>{getAverageAge(visibleUsers)}</strong>
      <small>лет</small>
    </article>
    <article class="statCard">
      <span>Отделов</span>
      <strong>{departments.length}</strong>
      <small>в выборке</small>
    </article>
    <article class="statCard">
      <span>Городов</span>
      <strong>{cityCount}</strong>
      <small>указано в профилях</small>
    </article>
  </section>

  <section class="analyticsGrid">
    <div class="panel">
      <div class="panelHeader">
        <h2>Роли</h2>
        <span>{allUsers.length} человек</span>
      </div>
      <div class="roleStats">
        {#each roles as userRole}
          <div class="roleStat">
            <span class={`badge ${roleTone[userRole]}`}>
              {roleLabels[userRole]}
            </span>
            <strong>{roleStats[userRole] ?? 0}</strong>
          </div>
        {/each}
      </div>
    </div>

    <div class="panel">
      <div class="panelHeader">
        <h2>Топ отделов</h2>
        <span>по числу пользователей</span>
      </div>
      <div class="bars">
        {#each departmentStats.slice(0, 6) as [name, count]}
          <div class="barRow">
            <span>{name}</span>
            <div class="barTrack">
              <div
                class="barFill"
                style={`width: ${(count / allUsers.length) * 100}%`}
              ></div>
            </div>
            <strong>{count}</strong>
          </div>
        {/each}
      </div>
    </div>
  </section>

  <section class="workspace">
    <div class="listPanel">
      <div class="toolbar">
        <label class="search">
          <span>Поиск</span>
          <input
            type="search"
            placeholder="Имя, email, компания, город..."
            bind:value={query}
          />
        </label>

        <label class="field compact">
          <span>Роль</span>
          <select bind:value={role}>
            <option value="">Все</option>
            {#each roles as userRole}
              <option value={userRole}>{roleLabels[userRole]}</option>
            {/each}
          </select>
        </label>

        <label class="field compact">
          <span>Пол</span>
          <select bind:value={gender}>
            <option value="">Все</option>
            {#each genders as userGender}
              <option value={userGender}>{userGender}</option>
            {/each}
          </select>
        </label>

        <label class="field compact">
          <span>Отдел</span>
          <select bind:value={department}>
            <option value="">Все</option>
            {#each departments as name}
              <option value={name}>{name}</option>
            {/each}
          </select>
        </label>

        <label class="field compact">
          <span>Сортировка</span>
          <select bind:value={sortKey}>
            <option value="name">Имя</option>
            <option value="age">Возраст</option>
            <option value="department">Отдел</option>
            <option value="role">Роль</option>
          </select>
        </label>
      </div>

      <div class="tableWrap">
        <table>
          <thead>
            <tr>
              <th>Пользователь</th>
              <th>Роль</th>
              <th>Отдел</th>
              <th>Локация</th>
              <th>Контакты</th>
            </tr>
          </thead>
          <tbody>
            {#each visibleUsers as user}
              <tr
                class:active={user.id === selectedUser?.id}
                on:click={() => (selectedUserId = user.id)}
              >
                <td>
                  <div class="person">
                    <img src={user.image} alt="" />
                    <div>
                      <strong>{getFullName(user)}</strong>
                      <span>@{user.username} · {user.age}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <span class={`badge ${roleTone[user.role]}`}>
                    {roleLabels[user.role]}
                  </span>
                </td>
                <td>
                  <strong>{user.company.department}</strong>
                  <span class="muted">{user.company.title}</span>
                </td>
                <td>{user.address.city}, {user.address.stateCode}</td>
                <td>
                  <a href={`mailto:${user.email}`}>{user.email}</a>
                  <span class="muted">{user.phone}</span>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>

      {#if visibleUsers.length === 0}
        <div class="empty">
          <h3>Ничего не найдено</h3>
          <p>Попробуйте изменить запрос или сбросить один из фильтров.</p>
        </div>
      {/if}
    </div>

    {#if selectedUser}
      <aside class="detailsPanel">
        <div class="profileHeader">
          <img src={selectedUser.image} alt="" />
          <div>
            <span class={`badge ${roleTone[selectedUser.role]}`}>
              {roleLabels[selectedUser.role]}
            </span>
            <h2>{getFullName(selectedUser)}</h2>
            <p>{selectedUser.company.title}</p>
          </div>
        </div>

        <dl class="detailsGrid">
          <div>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${selectedUser.email}`}>{selectedUser.email}</a>
            </dd>
          </div>
          <div>
            <dt>Телефон</dt>
            <dd>{selectedUser.phone}</dd>
          </div>
          <div>
            <dt>Компания</dt>
            <dd>{selectedUser.company.name}</dd>
          </div>
          <div>
            <dt>Отдел</dt>
            <dd>{selectedUser.company.department}</dd>
          </div>
          <div>
            <dt>Адрес</dt>
            <dd>
              {selectedUser.address.address}, {selectedUser.address.city},
              {selectedUser.address.state}
            </dd>
          </div>
          <div>
            <dt>Образование</dt>
            <dd>{selectedUser.university}</dd>
          </div>
        </dl>

        <div class="healthCard">
          <h3>Профиль</h3>
          <div class="chips">
            <span>{selectedUser.age} лет</span>
            <span>{Math.round(selectedUser.height)} см</span>
            <span>{Math.round(selectedUser.weight)} кг</span>
            <span>{selectedUser.bloodGroup}</span>
            <span>{selectedUser.eyeColor} eyes</span>
            <span>{selectedUser.hair.color}, {selectedUser.hair.type}</span>
          </div>
        </div>
      </aside>
    {/if}
  </section>
</main>
