const {
    STORAGE_KEY,
    getTasks,
    setTasks,
    saveTasks,
    loadTasks,
    addTask,
    deleteTask,
    toggleTask,
    clearTasks,
} = require("../taskManager");

beforeEach(() => {
    clearTasks();
});

describe("addTask", () => {
    test("adds a task with correct text and completed=false", () => {
        const task = addTask("Buy groceries");
        expect(task).toEqual({ text: "Buy groceries", completed: false });
        expect(getTasks()).toHaveLength(1);
        expect(getTasks()[0]).toEqual({ text: "Buy groceries", completed: false });
    });

    test("returns null for empty string", () => {
        expect(addTask("")).toBeNull();
        expect(getTasks()).toHaveLength(0);
    });

    test("returns null for whitespace-only string", () => {
        expect(addTask("   ")).toBeNull();
        expect(getTasks()).toHaveLength(0);
    });

    test("adds multiple tasks", () => {
        addTask("Task 1");
        addTask("Task 2");
        addTask("Task 3");
        expect(getTasks()).toHaveLength(3);
        expect(getTasks()[0].text).toBe("Task 1");
        expect(getTasks()[1].text).toBe("Task 2");
        expect(getTasks()[2].text).toBe("Task 3");
    });

    test("preserves leading/trailing whitespace in task text", () => {
        const task = addTask("  spaced task  ");
        expect(task.text).toBe("  spaced task  ");
    });
});

describe("deleteTask", () => {
    test("deletes a task by index", () => {
        addTask("Task A");
        addTask("Task B");
        addTask("Task C");
        const result = deleteTask(1);
        expect(result).toBe(true);
        expect(getTasks()).toHaveLength(2);
        expect(getTasks()[0].text).toBe("Task A");
        expect(getTasks()[1].text).toBe("Task C");
    });

    test("returns false for negative index", () => {
        addTask("Task");
        expect(deleteTask(-1)).toBe(false);
        expect(getTasks()).toHaveLength(1);
    });

    test("returns false for index out of bounds", () => {
        addTask("Task");
        expect(deleteTask(5)).toBe(false);
        expect(getTasks()).toHaveLength(1);
    });

    test("returns false for empty tasks list", () => {
        expect(deleteTask(0)).toBe(false);
    });

    test("deletes the first task", () => {
        addTask("First");
        addTask("Second");
        deleteTask(0);
        expect(getTasks()).toHaveLength(1);
        expect(getTasks()[0].text).toBe("Second");
    });

    test("deletes the last task", () => {
        addTask("First");
        addTask("Last");
        deleteTask(1);
        expect(getTasks()).toHaveLength(1);
        expect(getTasks()[0].text).toBe("First");
    });
});

describe("toggleTask", () => {
    test("toggles a task from not completed to completed", () => {
        addTask("Task");
        const result = toggleTask(0);
        expect(result).toBe(true);
        expect(getTasks()[0].completed).toBe(true);
    });

    test("toggles a task back to not completed", () => {
        addTask("Task");
        toggleTask(0);
        toggleTask(0);
        expect(getTasks()[0].completed).toBe(false);
    });

    test("returns false for invalid index", () => {
        expect(toggleTask(0)).toBe(false);
        addTask("Task");
        expect(toggleTask(5)).toBe(false);
        expect(toggleTask(-1)).toBe(false);
    });

    test("only toggles the specified task", () => {
        addTask("Task 1");
        addTask("Task 2");
        addTask("Task 3");
        toggleTask(1);
        expect(getTasks()[0].completed).toBe(false);
        expect(getTasks()[1].completed).toBe(true);
        expect(getTasks()[2].completed).toBe(false);
    });
});

describe("saveTasks and loadTasks", () => {
    let mockStorage;

    beforeEach(() => {
        mockStorage = {
            store: {},
            getItem(key) {
                return this.store[key] || null;
            },
            setItem(key, value) {
                this.store[key] = value;
            },
            removeItem(key) {
                delete this.store[key];
            },
        };
    });

    test("saveTasks persists tasks to storage", () => {
        addTask("Saved task");
        saveTasks(mockStorage);
        const stored = JSON.parse(mockStorage.store[STORAGE_KEY]);
        expect(stored).toEqual([{ text: "Saved task", completed: false }]);
    });

    test("loadTasks restores tasks from storage", () => {
        mockStorage.store[STORAGE_KEY] = JSON.stringify([
            { text: "Loaded task", completed: true },
        ]);
        const loaded = loadTasks(mockStorage);
        expect(loaded).toEqual([{ text: "Loaded task", completed: true }]);
        expect(getTasks()).toEqual([{ text: "Loaded task", completed: true }]);
    });

    test("loadTasks returns empty array when storage is empty", () => {
        const loaded = loadTasks(mockStorage);
        expect(loaded).toEqual([]);
        expect(getTasks()).toEqual([]);
    });

    test("saveTasks overwrites previous data", () => {
        addTask("First");
        saveTasks(mockStorage);
        clearTasks();
        addTask("Second");
        saveTasks(mockStorage);
        const stored = JSON.parse(mockStorage.store[STORAGE_KEY]);
        expect(stored).toHaveLength(1);
        expect(stored[0].text).toBe("Second");
    });

    test("round-trip: save then load preserves tasks", () => {
        addTask("Round trip");
        toggleTask(0);
        saveTasks(mockStorage);
        clearTasks();
        expect(getTasks()).toHaveLength(0);
        loadTasks(mockStorage);
        expect(getTasks()).toEqual([{ text: "Round trip", completed: true }]);
    });

    test("saveTasks uses the correct storage key", () => {
        addTask("Key test");
        saveTasks(mockStorage);
        expect(mockStorage.store).toHaveProperty(STORAGE_KEY);
        expect(STORAGE_KEY).toBe("tasks");
    });
});

describe("getTasks and setTasks", () => {
    test("getTasks returns current tasks array", () => {
        expect(getTasks()).toEqual([]);
        addTask("Item");
        expect(getTasks()).toHaveLength(1);
    });

    test("setTasks replaces the tasks array", () => {
        addTask("Old");
        setTasks([{ text: "New", completed: true }]);
        expect(getTasks()).toEqual([{ text: "New", completed: true }]);
    });

    test("setTasks with empty array clears tasks", () => {
        addTask("Temp");
        setTasks([]);
        expect(getTasks()).toEqual([]);
    });
});

describe("clearTasks", () => {
    test("removes all tasks", () => {
        addTask("A");
        addTask("B");
        clearTasks();
        expect(getTasks()).toEqual([]);
    });

    test("is idempotent on empty list", () => {
        clearTasks();
        expect(getTasks()).toEqual([]);
    });
});
