# Kommunikation mit der Datenbank

Alle Daten liegen in der Firebase Realtime Database in drei Bereichen: `users`, `contacts` und `tasks`.

## Wichtig vorab

- **Pfad oder Tabellenname:** GET bekommt einen Pfad **mit** Schrägstrich (`"/tasks"`). Alle anderen Funktionen bekommen den Tabellennamen **ohne** Schrägstrich (`"tasks"`).
- **Die `id`:** Jeder geladene Eintrag hat ein Feld `id`, das ist die Firebase-ID. Ändern und Löschen brauchen diese `id`, deshalb übergebt ihr immer den ganzen Eintrag.
- **Immer `await`:** Alle Funktionen sind asynchron. Ruft sie mit `await` auf, sonst sind die Daten noch nicht da bzw. noch nicht gespeichert.

## GET: Daten laden

```js
users = await getDatabaseElementsWithFirebaseIdsAsArray("/users");
contacts = await getDatabaseElementsWithFirebaseIdsAsArray("/contacts");
tasks = await getTasksFromDatabaseAsArray("/tasks");
```

Ergebnis ist ein Array. Jeder Eintrag hat seine Firebase-ID als `id`:

```js
{ id: "-P8Bv2SKnK5w4bKT4unx", name: "Anton Mayer", email: "antonm@example.com", phonenumber: "+491701234501" }
```

Bei Tasks sind fehlende Felder ergänzt: `subtasks` und `assignedTo` sind immer Arrays (notfalls leer), `description` und `priority` sind `null`, wenn nichts gesetzt ist.

## POST: Neuen Eintrag anlegen

```js
await addDataToDatabase("users", users, newUser);
await addDataToDatabase("contacts", contacts, newContact);
await addTaskToDatabase("tasks", tasks, newTask);
```

Parameter: `(tablename, array, entry)`

- `tablename`: der Bereich in der Datenbank, z. B. `"contacts"`
- `array`: das lokale Array, in das der neue Eintrag zusätzlich gelegt wird. **Ohne Anführungszeichen** übergeben (`contacts`, nicht `"contacts"`).
- `entry`: der neue Eintrag **ohne** `id`
- Bei Tasks müssen `subtasks` und `assignedTo` immer Arrays sein, notfalls leer (`[]`). Fehlt eines der beiden Felder oder ist es `null`, bricht die Funktion mit einem Fehler ab. Das gilt auch für PUT.

Firebase erzeugt die ID. Die Funktion schreibt sie in `entry.id` und legt den Eintrag ins lokale Array. Ihr müsst danach nicht neu laden.

## PUT: Bestehenden Eintrag ändern

```js
contact.phonenumber = "+491709999999";
await updateEntryInDatabase("contacts", contact);

task.status = "done";
await updateTaskInDatabase("tasks", task);
```

Parameter: `(tablename, entry)`

- `entry`: der **vollständige** Eintrag inklusive `id`, z. B. direkt aus dem `contacts`-Array

PUT ersetzt den ganzen Eintrag in der Datenbank. Fehlt ein Feld im übergebenen Objekt, ist es danach auch in der Datenbank weg. Ändert deshalb das geladene Objekt und übergebt es komplett.

PUT nur für Einträge verwenden, die es schon gibt. Neue Einträge immer mit POST anlegen, damit Firebase die ID vergibt.

## DELETE: Eintrag löschen

```js
await deleteEntryFromDatabase("contacts", contacts, contact);
await deleteEntryFromDatabase("tasks", tasks, task);
```

Parameter: `(tablename, array, entry)`

- `array`: das lokale Array, aus dem der Eintrag ebenfalls entfernt wird. **Ohne Anführungszeichen** übergeben (`contacts`, nicht `"contacts"`).
- `entry`: der Eintrag inklusive `id`

Die Funktion löscht den Eintrag in der Datenbank und im lokalen Array. Gibt es im Array keinen Eintrag mit dieser `id`, bleibt das Array unverändert.
