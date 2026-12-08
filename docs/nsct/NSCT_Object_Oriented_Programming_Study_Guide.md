# NSCT Object-Oriented Programming: Complete Preparation Guide

A simple-language companion to the NSCT Programming Fundamentals guide. Every topic has: **big idea → real-life analogy → key concepts → worked examples with output → quick revision box**.

> **Language note:** All examples use **C++**, matching the fundamentals guide. The *ideas* are the same in Java, C# and Python; only the syntax changes.

## Course Map

| # | Topic |
| --- | --- |
| 1 | Polymorphism and virtual functions |
| 2 | Classes and objects |
| 3 | Constructors and destructors |
| 4 | Encapsulation and access modifiers |
| 5 | Static members |
| 6 | Overloading |
| 7 | Composition and aggregation |
| 8 | Inheritance |
| 9 | Abstract classes and interfaces |
| 10 | Templates and generics |
| 11 | Exception handling |

> **Study tip:** The topics are listed in the course order, but they are easiest to learn in this order: **2 → 3 → 4 → 5 → 6 → 8 → 1 → 9 → 7 → 10 → 11**. Polymorphism (1) and abstract classes (9) only make sense after inheritance (8).

> **The four pillars of OOP:** **Encapsulation** (bundle data and functions, hide details), **Abstraction** (show only what matters), **Inheritance** (reuse and extend a class), **Polymorphism** (one interface, many behaviours).

---

# 1. Polymorphism and Virtual Functions

## 1.1 The Big Idea

**Polymorphism** means "many forms": the **same call** produces **different behaviour** depending on the **actual object** involved.

### Analogy: The "Play" button

The Play button on a TV remote, a music app and a game console looks the same, but each device does something different when you press it. Same message, different response.

## 1.2 Two Kinds of Polymorphism

| Type | Also called | Decided | Achieved by |
| --- | --- | --- | --- |
| **Compile-time** | static binding, early binding | by the compiler | function/operator overloading, templates |
| **Run-time** | dynamic binding, late binding | while the program runs | **virtual functions** + base-class pointer/reference |

## 1.3 Virtual Functions

A function declared `virtual` in the base class is looked up **at run time**, using the **real type of the object**, not the type of the pointer.

```cpp
class Shape {
public:
    virtual void draw() { cout << "Shape\n"; }
    virtual ~Shape() {}                 // virtual destructor (see 1.5)
};
class Circle : public Shape {
public:
    void draw() override { cout << "Circle\n"; }
};
class Square : public Shape {
public:
    void draw() override { cout << "Square\n"; }
};

int main() {
    Shape* s[2] = { new Circle, new Square };
    for (int i = 0; i < 2; i++) s[i]->draw();
    for (int i = 0; i < 2; i++) delete s[i];
}
```

**Output:**

```
Circle
Square
```

If `draw()` were **not** `virtual`, the output would be `Shape` and `Shape`, because the compiler would pick the function from the **pointer type** (`Shape*`).

## 1.4 How It Works: vtable and vptr

- Each class with virtual functions has a hidden table of function addresses: the **vtable**.
- Each object carries a hidden pointer, the **vptr**, to its class's vtable.
- A virtual call follows `object → vptr → vtable → correct function`.
- Cost: a little extra memory per object (one pointer) and one extra indirection per call.

## 1.5 Important Rules

| Rule | Detail |
| --- | --- |
| `override` keyword (C++11) | Makes the compiler **check** that you really override a base virtual function. Catches typos and signature mismatches. |
| `final` | Prevents further overriding (on a function) or further inheriting (on a class). |
| **Virtual destructor** | If you delete a derived object through a base pointer, the base destructor **must be virtual**, otherwise only the base part is destroyed (undefined behaviour, leaks). |
| Signature must match | Same name, same parameters, compatible return type. A different parameter list **hides**, not overrides. |
| Virtual is inherited | Once virtual in the base, it stays virtual in all derived classes. |
| Not virtual | Constructors, `static` functions and friend functions can never be virtual. |
| Calls inside constructors | A virtual call inside a constructor/destructor runs the version of the **currently constructing** class, not the derived one. |
| Default arguments | Resolved **statically** from the pointer type, even for virtual calls. |

## 1.6 Object Slicing

Assigning a derived object **by value** to a base object copies only the base part. The derived part is **sliced off** and virtual behaviour is lost.

```cpp
Circle c;
Shape s = c;      // slicing: s is a pure Shape
s.draw();         // prints Shape
Shape& r = c;     // reference: no slicing
r.draw();         // prints Circle
```

**Rule:** to get polymorphism, use **pointers or references** to the base class, never by-value objects.

## 1.7 Overriding vs Overloading vs Hiding

|  | Overriding | Overloading | Hiding |
| --- | --- | --- | --- |
| Where | Base ↔ derived | Same class/scope | Derived hides base name |
| Signature | Same | Different parameters | Different (or non-virtual) |
| Binding | Run time (if `virtual`) | Compile time | Compile time |

## 1.8 Quick Revision Box

- Run-time polymorphism needs: **inheritance + virtual function + base pointer/reference**.
- Without `virtual`, the **pointer type** decides; with `virtual`, the **object type** decides.
- Use `override`; make base destructors `virtual`.
- vtable = per class; vptr = per object.
- Passing by value causes **slicing**.

---

# 2. Classes and Objects

## 2.1 The Big Idea

A **class** is a **user-defined type** that bundles **data (members)** and **functions (methods)** that work on that data. An **object** is a **real instance** of a class that occupies memory.

### Analogy: Blueprint and house

A blueprint (class) describes rooms and doors but nobody lives in it. From one blueprint you can build many houses (objects), each with its own furniture (data) but the same layout.

## 2.2 Defining a Class

```cpp
class Student {
private:                       // data members (state)
    string name;
    int marks;
public:                        // member functions (behaviour)
    void set(string n, int m) { name = n; marks = m; }
    void show() const { cout << name << ": " << marks << endl; }
};

int main() {
    Student a, b;              // two objects
    a.set("Ali", 80);
    b.set("Sara", 92);
    a.show();
    b.show();
}
```

**Output:**

```
Ali: 80
Sara: 92
```

Each object has its **own copy of the data members**. All objects **share** the single copy of the member functions.

## 2.3 Key Concepts

- **Dot operator** `obj.member` for objects; **arrow operator** `ptr->member` for pointers to objects.
- **Scope resolution** `::` lets you define a function outside the class:

```cpp
class Student { public: void show() const; };
void Student::show() const { cout << "Hi"; }
```

- **`this` pointer:** a hidden pointer inside every non-static member function that holds the address of the current object. `this->marks` is the same as `marks`; it is needed to resolve name clashes (`this->name = name;`) or return the object itself (`return *this;`).
- **`const` member function:** `void show() const` promises **not to modify** the object. Only such functions can be called on a `const` object.
- **Default access:** members of a `class` are **private**; members of a `struct` are **public**. That is the **only** difference in C++.
- **Member functions defined inside the class** are implicitly `inline` candidates.
- A class can have **arrays of objects** (`Student s[3];`) and **pointers to objects** (`Student* p = new Student;`).
- An **empty class** still has size **1 byte** so each object has a unique address.

## 2.4 Class vs Struct vs Object

| Term | Meaning |
| --- | --- |
| Class | Blueprint, no memory used until an object exists (except static members) |
| Object | Instance in memory with its own data |
| Struct | Same as a class, but default access is public |

## 2.5 Method Chaining with `this`

```cpp
class Counter {
    int n = 0;
public:
    Counter& add() { n++; return *this; }
    int get() const { return n; }
};
Counter c;
c.add().add().add();
cout << c.get();           // 3
```

## 2.6 Object Oriented Design: History, Advantages and Identifying Classes

### From procedures to objects (history)
| Era | Idea | Example languages |
|---|---|---|
| 1950s to 60s | Unstructured code with `goto` | Early FORTRAN, assembly |
| 1970s | **Procedural / structured** programming: functions that act on shared data | C, Pascal |
| 1967 | First OO ideas: classes, objects, inheritance | **Simula 67** |
| 1970s to 80s | Pure object orientation: "everything is an object" | **Smalltalk** |
| 1985 onward | OO added to C | **C++** (Bjarne Stroustrup) |
| 1995 onward | OO with garbage collection, platform independence | **Java**, C#, Python |

**Why move to OO?** In large procedural programs, many functions change the same global data, so one change can break code far away. OO bundles data with the functions that are allowed to change it.

### Advantages of object oriented design
- **Modularity:** each class is a self contained unit.
- **Encapsulation / information hiding:** internal details can change without breaking users of the class.
- **Reusability:** use existing classes through composition or inheritance.
- **Extensibility:** add new subclasses without changing existing code (polymorphism).
- **Maintainability:** bugs are usually local to one class.
- **Natural modelling:** software objects mirror real things (Student, Course, Account).
- Costs: more up front design, can be slower or heavier for very small programs.

### Identifying classes and their relationships (from a problem statement)
**Noun / verb analysis:**
1. Underline the **nouns** → candidate **classes** or **attributes**.
2. Underline the **verbs** → candidate **methods** (behaviour) or **relationships**.
3. Remove duplicates, vague words ("system", "information") and nouns that are just simple values (they become attributes).

**Example:** "A **university** offers many **courses**. A **student** **enrolls** in courses. Each course **has** one **teacher** and a **title**. A **department** **contains** teachers."
- Classes: University, Course, Student, Teacher, Department. `title` is an attribute of Course.
- Behaviour: `Student::enroll(Course&)`.

**Choosing the relationship**

| Phrase in the problem | Relationship | C++ shape |
|---|---|---|
| "**is a** kind of" (a Car is a Vehicle) | **Inheritance** | `class Car : public Vehicle` |
| "**has a / is made of**", part cannot live alone (a House has Rooms) | **Composition** | member object `Room rooms[5];` |
| "**has a**", part can live alone (a Department has Teachers) | **Aggregation** | pointer/reference to an object created elsewhere |
| "**uses / works with**" (a Student enrolls in a Course) | **Association** | pointer or reference, both live independently |
| "uses temporarily" (a Printer prints a Report) | **Dependency** | parameter of a method |

**Exam tip:** prefer **composition over inheritance** unless there is a true "is a" relationship.

## 2.7 Const vs Non-const Member Functions

A `const` member function **promises not to change the object**. Write `const` after the parameter list.
```cpp
class Account {
    double balance;
public:
    double getBalance() const { return balance; }      // read only
    void deposit(double amt)  { balance += amt; }       // changes the object
    // void bad() const { balance = 0; }               // ERROR: cannot modify in a const function
};
```
**Rules**
- A **const object** (or a const reference / pointer to one) can call **only const member functions**.
  ```cpp
  const Account a;
  a.getBalance();   // OK
  a.deposit(100);   // ERROR: deposit is non-const
  ```
- A non-const object can call both.
- Inside a const function, `this` has type `const Account*`.
- You can **overload** on const: `int& at(int i);` and `const int& at(int i) const;` (the STL does this for `operator[]`).
- `mutable` members may still be changed inside a const function (e.g. a cache or a counter).
- Pass large objects as `const T&`: no copy and no accidental change.

**Exam tip:** a compile error "passing const X as this argument discards qualifiers" means a const object called a non-const function.

## 2.8 Quick Revision Box

- Class = blueprint (type); object = instance (memory).
- `class` default **private**, `struct` default **public**.
- Each object has its own data; functions are shared.
- `this` = address of the current object; `*this` = the object.
- `const` member functions cannot change members.
- `obj.member` vs `ptr->member`; `Class::function` defines outside.

---

# 3. Constructors and Destructors

## 3.1 The Big Idea

A **constructor** runs **automatically** when an object is created and sets it up properly. A **destructor** runs **automatically** when the object dies and cleans up.

### Analogy: Moving in and moving out

When you move into a flat the landlord hands you keys and connects utilities (constructor). When you leave you return keys and settle bills (destructor).

## 3.2 Rules of Constructors

- Same **name as the class**, **no return type** (not even `void`).
- Can be **overloaded** (many constructors with different parameters).
- Called automatically; you cannot call it like a normal function.
- If you write **no** constructor, the compiler provides a **default constructor**. If you write **any** constructor, the compiler **no longer** provides the default one.

## 3.3 Types of Constructors

| Type | Example | When it runs |
| --- | --- | --- |
| **Default** | `Box()` | `Box b;` |
| **Parameterized** | `Box(int l, int w)` | `Box b(3, 4);` |
| **Copy** | `Box(const Box& o)` | `Box b2 = b1;` or passing/returning by value |
| **Delegating** (C++11) | `Box() : Box(1, 1) {}` | one constructor calls another |

```cpp
class Box {
    int l, w;
public:
    Box() : l(1), w(1) {}
    Box(int a, int b) : l(a), w(b) {}
    Box(const Box& o) : l(o.l), w(o.w) {}
    int area() const { return l * w; }
};
Box a;              // default
Box b(3, 4);        // parameterized
Box c = b;          // copy
cout << a.area() << " " << b.area() << " " << c.area();   // 1 12 12
```

## 3.4 Member Initializer List

`Box(int a, int b) : l(a), w(b) {}` initializes members **before** the body runs.

- **Required** for `const` members, **reference** members and members/base classes **without a default constructor**.
- Members are initialized in the order of **declaration in the class**, **not** the order in the list.

## 3.5 Destructor

- Name is `~ClassName()`, **no parameters, no return type**, and **only one per class** (cannot be overloaded).
- Runs when an object goes out of scope, when `delete` is used, or at program end for globals.
- Use it to **release resources**: `delete`, close files, free handles.

## 3.6 Order of Construction and Destruction

```cpp
class A { public: A() { cout << "A ctor\n"; } ~A() { cout << "A dtor\n"; } };
class B { public: B() { cout << "B ctor\n"; } ~B() { cout << "B dtor\n"; } };

int main() {
    A a;
    B b;
    cout << "in main\n";
}
```

**Output:**

```
A ctor
B ctor
in main
B dtor
A dtor
```

**Destruction is in the reverse order of construction** (last created, first destroyed, like a stack). For inheritance: **base** constructs first, **derived** next; destruction is **derived** first, **base** last.

## 3.7 Shallow Copy vs Deep Copy

The **default copy constructor** copies members one by one (**shallow copy**). With a **pointer** member, both objects then point to the **same memory**: changing one changes the other, and both destructors `delete` the same block (**double free**).

```cpp
class Buffer {
    int n;
    int* d;
public:
    Buffer(int size) : n(size), d(new int[size]) {}
    Buffer(const Buffer& o) : n(o.n), d(new int[o.n]) {     // deep copy
        for (int i = 0; i < n; i++) d[i] = o.d[i];
    }
    ~Buffer() { delete[] d; }
};
```

### Rule of Three (Rule of Five in C++11)

If a class needs a **custom destructor**, it almost always also needs a **custom copy constructor** and a **custom copy assignment operator**. (Rule of Five adds the move constructor and move assignment.)

## 3.8 `= default` and `= delete`

```cpp
class P {
public:
    P() = default;                    // ask the compiler to generate it
    P(const P&) = delete;             // forbid copying
};
```

## 3.9 Quick Revision Box

- Constructor: class name, no return type, overloadable; destructor: `~Name()`, one only.
- Writing any constructor removes the compiler's default constructor.
- Use the **initializer list** for `const`, reference and no-default-constructor members; order follows declaration.
- Construction order: base → members → derived body. Destruction: exact reverse.
- Pointer members need a **deep copy** (copy constructor + assignment + destructor).

---

# 4. Encapsulation and Access Modifiers

## 4.1 The Big Idea

**Encapsulation** = **wrapping data and the functions that use it into one unit (the class)** and **controlling who can touch the data**. Data is hidden; you interact through a public interface.

### Analogy: A medicine capsule / ATM

You cannot reach into the ATM's cash box. You use the screen and buttons (public interface), and the machine checks every request (validation) before acting.

## 4.2 Access Modifiers

| Modifier | Same class | Derived class | Outside code |
| --- | :-: | :-: | :-: |
| `public` | ✔ | ✔ | ✔ |
| `protected` | ✔ | ✔ | ✘ |
| `private` | ✔ | ✘ | ✘ |

Default: `class` → private, `struct` → public. Access is checked at **compile time**, per **class** (not per object): one object can read another object's private data **of the same class**.

## 4.3 Getters, Setters and Validation

```cpp
class Account {
    double balance;                       // hidden
public:
    Account(double b = 0) : balance(b > 0 ? b : 0) {}
    void deposit(double x)   { if (x > 0) balance += x; }
    bool withdraw(double x) {
        if (x > 0 && x <= balance) { balance -= x; return true; }
        return false;
    }
    double getBalance() const { return balance; }
};

int main() {
    Account a(500);
    a.deposit(200);
    cout << a.withdraw(1000) << " " << a.getBalance();
}
```

**Output:** `0 700`   (withdraw failed, balance unchanged)

The outside code can **never** set `balance = -999`; the class protects its own **invariants**.

## 4.4 `friend`

A `friend` function or class can access **private** members even though it is not a member. Friendship is **not inherited**, **not mutual**, and **not transitive**. It weakens encapsulation, so use it sparingly (for example, `operator<<`).

```cpp
class Box {
    int w = 5;
    friend void show(const Box& b);
};
void show(const Box& b) { cout << b.w; }     // allowed
```

## 4.5 Access in Inheritance

| Base member | `public` inheritance | `protected` inheritance | `private` inheritance |
| --- | :-: | :-: | :-: |
| public | public | protected | private |
| protected | protected | protected | private |
| private | not accessible | not accessible | not accessible |

Private base members are **inherited** (they exist in the object) but **not accessible** by name in the derived class.

## 4.6 Encapsulation vs Abstraction

- **Encapsulation** = **how** you hide data (private members, public methods).
- **Abstraction** = **what** you show (a simple interface hiding complex work).

## 4.7 Quick Revision Box

- `private` (class only) < `protected` (class + derived) < `public` (everyone).
- Make data **private**, expose behaviour through **public** methods with validation.
- `friend` breaks the wall: not inherited, not mutual, not transitive.
- Private members of a base class are never directly accessible in the derived class.
- Access control works at **compile time** and per class.

---

# 5. Static Members

## 5.1 The Big Idea

A **static member** belongs to the **class itself**, not to any single object. There is **one shared copy** no matter how many objects exist.

### Analogy: School notice board

Every student has their own bag (normal member), but the whole school shares **one** notice board (static member).

## 5.2 Static Data Members

- Declared with `static` inside the class and **defined once outside** (before C++17):

```cpp
class Counter {
    static int count;                  // declaration
public:
    Counter()  { count++; }
    ~Counter() { count--; }
    static int getCount() { return count; }
};
int Counter::count = 0;                // definition (allocates memory)
```

- C++17: `static inline int count = 0;` can be defined inside the class.
- Exists **even if no object is created**. Not counted in `sizeof(object)`.

## 5.3 Static Member Functions

- Called with `ClassName::function()` (no object needed).
- Have **no `this` pointer**, so they can use **only static members** directly.
- Cannot be `virtual` or `const`.

```cpp
int main() {
    Counter a, b;
    cout << Counter::getCount() << endl;          // 2
    {
        Counter c;
        cout << Counter::getCount() << endl;      // 3
    }                                             // c destroyed here
    cout << Counter::getCount() << endl;          // 2
}
```

**Output:**

```
2
3
2
```

## 5.4 Static vs Non-static

|  | Non-static member | Static member |
| --- | --- | --- |
| Copies | One per object | One per class |
| Access | `obj.member` | `Class::member` (or via object) |
| `this` pointer | Yes | No |
| Can access non-static data | Yes | Only through an object |
| Lifetime | Object's lifetime | Whole program |

## 5.5 Other Uses of `static`

- **Static local variable:** initialized **once**, keeps its value between calls.

```cpp
void f() { static int n = 0; n++; cout << n << " "; }
f(); f(); f();          // 1 2 3
```

- **Static global/function:** visible only inside its own file (internal linkage).

## 5.6 Quick Revision Box

- Static member = **one shared copy** per class.
- Define static data **outside** the class (or `inline` in C++17).
- Static functions have **no `this`**, so no direct access to non-static members.
- Call with `Class::name()`; works with zero objects.
- Typical use: object counters, shared configuration, ID generators.

---

# 6. Overloading

## 6.1 The Big Idea

**Overloading** lets you give the **same name** to several functions (or operators) that do **different jobs** depending on their arguments. The compiler chooses the right one at **compile time**.

### Analogy: The word "open"

You *open* a door, a bottle, a file and a bank account. One word, but the action depends on what you apply it to.

## 6.2 Function Overloading

Functions with the **same name** must differ in the **number**, **type** or **order** of parameters.

```cpp
int    add(int a, int b)           { return a + b; }
double add(double a, double b)     { return a + b; }
int    add(int a, int b, int c)    { return a + b + c; }

cout << add(2, 3) << " " << add(2.5, 1.5) << " " << add(1, 2, 3);
```

**Output:** `5 4 6`

### Rules

| Rule | Detail |
| --- | --- |
| Return type alone is **not enough** | `int f(int)` and `double f(int)` cause a compile error. |
| Parameter names do not matter | Only types and count do. |
| `const` on a member function **counts** | `void f()` and `void f() const` are different overloads. |
| Ambiguity | `add(2, 3.5)` with the overloads above is **ambiguous** (both arguments need a conversion), so it does not compile. |
| Default arguments | Can make a call ambiguous: `f(int)` and `f(int, int = 5)` clash on `f(1)`. |
| Overloading vs overriding | Overloading = same scope, different parameters. Overriding = base/derived, same signature. |

**Resolution order:** exact match → promotion (`char`→`int`) → standard conversion (`int`→`double`) → user-defined conversion.

## 6.3 Operator Overloading

You can give **operators** meaning for your own classes. The syntax is a function named `operator` followed by the symbol.

```cpp
class Point {
    int x, y;
public:
    Point(int x = 0, int y = 0) : x(x), y(y) {}
    Point operator+(const Point& o) const { return Point(x + o.x, y + o.y); }
    bool  operator==(const Point& o) const { return x == o.x && y == o.y; }
    Point& operator++()    { x++; y++; return *this; }                 // prefix
    Point  operator++(int) { Point t = *this; x++; y++; return t; }    // postfix
    friend ostream& operator<<(ostream& os, const Point& p) {
        return os << "(" << p.x << "," << p.y << ")";
    }
};

int main() {
    Point a(1, 2), b(3, 4);
    cout << a + b << endl;        // (4,6)
    cout << (a == b) << endl;     // 0
    cout << ++a << endl;          // (2,3)   a is now (2,3)
    cout << a++ << endl;          // (2,3)   old value, then a becomes (3,4)
    cout << a << endl;            // (3,4)
}
```

### Rules for Operator Overloading

- **Cannot be overloaded:** `::` `.` `.*` `?:` `sizeof` `typeid`.
- You **cannot** invent new operators, change **precedence**, **associativity** or the **number of operands**.
- At least one operand must be a **user-defined type** (you cannot redefine `int + int`).
- `=`, `[]`, `()`, `->` **must** be **member** functions.
- `<<` and `>>` for streams must be **non-member** (usually `friend`), because the left operand is `ostream`/`istream`.
- **Postfix** `++` uses a dummy `int` parameter to distinguish it from prefix.
- Prefix returns a **reference** (the updated object); postfix returns a **copy** (the old value), so prefix is faster.
- A **member** operator takes **one fewer** parameter than a non-member (the left operand is `*this`).

| Operator form | Member | Non-member |
| --- | --- | --- |
| Binary `a + b` | `a.operator+(b)` (1 parameter) | `operator+(a, b)` (2 parameters) |
| Unary `-a` | `a.operator-()` (0 parameters) | `operator-(a)` (1 parameter) |

## 6.4 Object Streams and Object Serialization

**Serialization** means converting an object into a sequence of bytes or text so it can be **saved to a file or sent over a network**. **Deserialization** rebuilds the object from that data.

**Analogy:** packing a charpai flat into a box to send by courier (serialize) and assembling it again at the other end (deserialize).

### C++ streams
- `ofstream` writes to a file, `ifstream` reads, `fstream` does both. `cout`/`cin` are streams to the console.
- Overload `<<` and `>>` as **friend** functions so your objects work with any stream:
```cpp
class Student {
    std::string name; int roll;
public:
    friend std::ostream& operator<<(std::ostream& out, const Student& s) {
        return out << s.roll << ' ' << s.name << '\n';      // serialize as text
    }
    friend std::istream& operator>>(std::istream& in, Student& s) {
        return in >> s.roll >> s.name;                       // deserialize
    }
};
std::ofstream f("students.txt");  f << stu;     // save
std::ifstream g("students.txt");  g >> stu2;    // load
```
- **Text** format is readable and portable. **Binary** format (`write`/`read` with `ios::binary`) is compact and fast, but it is **unsafe for objects that contain pointers** (e.g. `std::string`, `vector`): it would save the address, not the data. Save the contents field by field instead.

### In other languages
- **Java:** a class implements the marker interface `Serializable`; `ObjectOutputStream.writeObject()` and `ObjectInputStream.readObject()`; fields marked **`transient`** are not saved.
- **Python:** `pickle` (Python only; never unpickle untrusted data), `json` (portable).
- Common portable formats: **JSON, XML, Protocol Buffers**.

**Exam tips**
- Saving an object's state to a file → **serialization**.
- A Java field that must not be saved (e.g. a password) → `transient`.
- Writing an object with a pointer member in raw binary saves only the **address**, so loading it later is broken.

## 6.5 Quick Revision Box

- Same name, **different parameter list** (count, type, order); return type does not count.
- Overloading is resolved at **compile time** (static polymorphism).
- `const` member overloads are distinct.
- Cannot overload `::`, `.`, `.*`, `?:`, `sizeof`.
- `operator<<` is a non-member/friend; `=`, `[]`, `()`, `->` are members.
- Postfix `++` takes a dummy `int`.

---

# 7. Composition and Aggregation

## 7.1 The Big Idea

Sometimes objects are built **from other objects**. This is a **"has-a"** relationship, in contrast to inheritance's **"is-a"** relationship.

| Relationship | Question to ask | Example |
| --- | --- | --- |
| Inheritance | Is a *Dog* an *Animal*? Yes → **is-a** | `class Dog : public Animal` |
| Composition / Aggregation | Does a *Car* have an *Engine*? Yes → **has-a** | `Engine e;` inside `Car` |

**Design rule:** *prefer composition over inheritance* when the relationship is "has-a". It is more flexible and gives looser coupling.

## 7.2 Composition (Strong Ownership)

The part is a **member object** of the whole. The part is **created with** the whole and **destroyed with** the whole. The part **cannot exist independently**.

### Analogy: Heart and body

A heart (in a living body) is part of that body. When the body ceases to exist, so does that heart.

```cpp
class Engine {
public:
    Engine()  { cout << "Engine built\n"; }
    ~Engine() { cout << "Engine destroyed\n"; }
};
class Car {
    Engine e;                              // composition: member object
public:
    Car()  { cout << "Car built\n"; }
    ~Car() { cout << "Car destroyed\n"; }
};
int main() { Car c; }
```

**Output:**

```
Engine built
Car built
Car destroyed
Engine destroyed
```

Member objects are constructed **before** the body of the owner's constructor and destroyed **after** the body of its destructor.

## 7.3 Aggregation (Weak Ownership)

The whole **refers to** parts that **exist independently**, usually through a **pointer or reference**. The whole does **not** control the part's lifetime.

### Analogy: Team and players

A team has players, but if the team is dissolved the players still exist and can join another team.

```cpp
class Teacher {
public:
    string name;
    Teacher(string n) : name(n) {}
};
class Department {
    Teacher* t;                            // aggregation: pointer to an outside object
public:
    Department(Teacher* p) : t(p) {}
    void show() { cout << t->name << endl; }
};
int main() {
    Teacher t("Dr. Khan");
    {
        Department d(&t);
        d.show();                          // Dr. Khan
    }                                      // d destroyed, t still alive
    cout << t.name;                        // Dr. Khan
}
```

## 7.4 Composition vs Aggregation vs Association

|  | Association | Aggregation | Composition |
| --- | --- | --- | --- |
| Meaning | "uses" | "has-a" (weak) | "owns / part-of" (strong) |
| Lifetime | Independent | Independent | Part dies with whole |
| Typical code | Pointer/reference parameter | Pointer/reference member | Member object (or owned `new`) |
| UML symbol | plain line | **hollow** diamond ◇ | **filled** diamond ◆ |
| Example | Doctor–Patient | Department–Teacher | House–Room |

**Quick test:** *If I delete the whole, should the part be deleted too?* **Yes → composition. No → aggregation.**

## 7.5 Quick Revision Box

- Composition/aggregation = **has-a**; inheritance = **is-a**.
- Composition: part is a member object, same lifetime as the whole. Filled diamond.
- Aggregation: whole holds a pointer/reference to an independent part. Hollow diamond.
- Member objects are **constructed first, destroyed last** (relative to the owner's body).
- Prefer composition over inheritance for flexibility.

---

# 8. Inheritance

## 8.1 The Big Idea

**Inheritance** lets a new class (**derived / child**) **reuse and extend** an existing class (**base / parent**). The child gets the parent's members and can add or change behaviour. It models an **"is-a"** relationship.

### Analogy: Family traits

A child inherits features from parents (eye colour, surname) and adds their own skills.

## 8.2 Syntax and Example

```cpp
class Animal {
protected:
    string name;
public:
    Animal(string n) : name(n) { cout << "Animal ctor\n"; }
    void eat() { cout << name << " eats\n"; }
    ~Animal() { cout << "Animal dtor\n"; }
};
class Dog : public Animal {
public:
    Dog(string n) : Animal(n) { cout << "Dog ctor\n"; }    // call base constructor
    void bark() { cout << name << " barks\n"; }
    ~Dog() { cout << "Dog dtor\n"; }
};
int main() {
    Dog d("Rex");
    d.eat();
    d.bark();
}
```

**Output:**

```
Animal ctor
Dog ctor
Rex eats
Rex barks
Dog dtor
Animal dtor
```

**Order:** base constructor → derived constructor → derived destructor → base destructor.

## 8.3 Key Facts

- **Constructors, destructors and assignment operators are NOT inherited.** The derived constructor must call the base constructor through the initializer list (otherwise the base **default** constructor is used; if there is none, a compile error).
- A derived class can access **public** and **protected** members of the base, never **private**.
- **Overriding / hiding:** a derived function with the same name **hides all** base overloads of that name. Use `Base::f()` to call the base version, or `using Base::f;` to bring it back.
- A base pointer can point to a derived object (**upcasting**, safe). The reverse needs a cast (**downcasting**, use `dynamic_cast`).
- `class D : Base` (no keyword) means **private** inheritance for `class`, **public** for `struct`.
- Use **public** inheritance for is-a; private/protected inheritance means "implemented in terms of".

## 8.4 Types of Inheritance

| Type | Shape | Example |
| --- | --- | --- |
| **Single** | A → B | `Dog : Animal` |
| **Multilevel** | A → B → C | `Puppy : Dog : Animal` |
| **Multiple** | A, B → C | `class C : public A, public B` |
| **Hierarchical** | A → B, A → C | `Dog` and `Cat` both from `Animal` |
| **Hybrid** | mix of the above | often creates the diamond problem |

## 8.5 The Diamond Problem and Virtual Inheritance

With multiple inheritance, if `B` and `C` both inherit from `A`, then `D : B, C` would contain **two copies of A**. Accessing `A`'s member from `D` is **ambiguous**.

```cpp
class A { public: int x; };
class B : virtual public A {};
class C : virtual public A {};
class D : public B, public C {};      // now D has only ONE A
D d;
d.x = 5;                              // no ambiguity
```

`virtual` inheritance makes `B` and `C` **share** one `A` sub-object. The **most-derived class** (`D`) is the one that constructs `A`.

## 8.6 Quick Revision Box

- Inheritance = **is-a**, reuse + extension. Syntax: `class Derived : public Base`.
- Construction base-first, destruction derived-first.
- Constructors/destructors/assignment are **not inherited**; pass arguments with `Derived(...) : Base(...)`.
- `protected` is visible to derived classes; `private` is not.
- Diamond problem → `virtual` inheritance.
- To be safe with base pointers, make base destructors `virtual` (see *Polymorphism and Virtual Functions*).

---

# 9. Abstract Classes and Interfaces

## 9.1 The Big Idea

An **abstract class** is an **incomplete class** that exists only to be a **base** for other classes. It declares **what** must be done but leaves **how** to the children.

### Analogy: A driving licence "Vehicle" rule

The rule says "every vehicle must be able to move". It does not say how a bicycle or a truck moves. Each real vehicle must supply its own way.

## 9.2 Pure Virtual Functions

A **pure virtual function** has **no body** (usually) and ends with `= 0`. Any class with **at least one** pure virtual function is **abstract**.

```cpp
class Shape {                                   // abstract
public:
    virtual double area() const = 0;            // pure virtual
    virtual ~Shape() {}
};
class Rect : public Shape {
    double w, h;
public:
    Rect(double w, double h) : w(w), h(h) {}
    double area() const override { return w * h; }
};
class Circle : public Shape {
    double r;
public:
    Circle(double r) : r(r) {}
    double area() const override { return 3.14 * r * r; }
};

int main() {
    Shape* s[2] = { new Rect(3, 4), new Circle(2) };
    for (int i = 0; i < 2; i++) cout << s[i]->area() << endl;
    for (int i = 0; i < 2; i++) delete s[i];
    // Shape x;      // ERROR: cannot create an object of an abstract class
}
```

**Output:**

```
12
12.56
```

## 9.3 Rules

- You **cannot create objects** of an abstract class, but you **can** have **pointers and references** to it (that is how polymorphism works).
- A derived class must **override every** pure virtual function, otherwise it **is also abstract**.
- An abstract class **can** have constructors, data members, normal functions and even a body for a pure virtual function (defined outside the class).
- A **pure virtual destructor** `virtual ~A() = 0;` is allowed but **must also have a body** (`A::~A() {}`) because it is always called.
- Abstract classes are used with **virtual functions**, so run-time polymorphism applies.

## 9.4 Interfaces

C++ has **no `interface` keyword**. An **interface** is a class with **only pure virtual functions** and **no data**. A class can **implement several** interfaces (multiple inheritance is safe here because no state is shared). In **Java/C#** the `interface` keyword exists and a class `implements` it.

```cpp
class Printable { public: virtual void print() const = 0; virtual ~Printable() {} };
class Saveable  { public: virtual void save() const  = 0; virtual ~Saveable()  {} };
class Report : public Printable, public Saveable {
public:
    void print() const override { cout << "Printing\n"; }
    void save()  const override { cout << "Saving\n"; }
};
```

## 9.5 Abstract Class vs Interface

|  | Abstract class | Interface (pure abstract class) |
| --- | --- | --- |
| Pure virtual functions | At least one | **All** functions |
| Data members | Allowed | None (normally) |
| Implemented functions | Allowed | None (in classic C++) |
| Constructors | Allowed | Not needed |
| Purpose | Shared **code + contract** | Pure **contract** (capability) |
| Inheritance count | Usually one base | A class can implement **many** |
| Relationship | "is-a" | "can-do" |

## 9.6 Quick Revision Box

- Pure virtual: `virtual void f() = 0;` → class becomes **abstract**.
- **No objects** of abstract classes; pointers/references are fine.
- Derived classes must override **all** pure virtuals, or stay abstract.
- Interface = all pure virtual, no data; a class can implement many.
- Pure virtual destructor needs a **body**.

---

# 10. Templates and Generics

## 10.1 The Big Idea

A **template** is a **blueprint for code** that works with **any data type**. You write the logic **once**, and the compiler generates a separate version for each type you use. This is **generic programming**.

### Analogy: A cookie cutter

One cutter shape (the template) can be pressed into chocolate, dough or cheese (the types). The shape stays the same; the material changes.

## 10.2 Function Templates

```cpp
template <typename T>
T maxOf(T a, T b) { return (a > b) ? a : b; }

cout << maxOf(3, 7) << " " << maxOf(2.5, 1.5) << " " << maxOf<char>('a', 'z');
```

**Output:** `7 2.5 z`

- `typename` and `class` mean the same in `template <typename T>`.
- The compiler **deduces** `T` from the arguments. `maxOf(3, 2.5)` **fails** (T would be both `int` and `double`); write `maxOf<double>(3, 2.5)` instead.
- The compiler creates an **instantiation** (a real function) for each type used: `maxOf<int>`, `maxOf<double>` and so on.
- Several parameters are allowed: `template <typename T, typename U>`.

## 10.3 Class Templates

```cpp
template <typename T>
class Stack {
    T data[100];
    int top = -1;
public:
    void push(T x) { data[++top] = x; }
    T pop()        { return data[top--]; }
    bool empty() const { return top == -1; }
};

int main() {
    Stack<int> s;                  // you must write the type for class templates
    s.push(1); s.push(2); s.push(3);
    cout << s.pop() << s.pop();    // 3 then 2
    Stack<string> names;           // a completely different type
}
```

**Output:** `32`

If you define a member function **outside** the class, repeat the template header:

```cpp
template <typename T>
void Stack<T>::push(T x) { data[++top] = x; }
```

## 10.4 Non-type Parameters and Specialization

- **Non-type parameter:** a constant value as a parameter, e.g. `template <typename T, int N> class Array { T a[N]; };` used as `Array<int, 10> x;`.
- **Full specialization:** a special version for one specific type, e.g. `template <> class Stack<bool> { /* packed bits */ };`.
- **Overloading vs templates:** if a normal function and a template both match exactly, the **normal function is preferred**.

## 10.5 Key Facts

| Fact | Detail |
| --- | --- |
| Resolved at | **Compile time** (static polymorphism) |
| Placement | Template definitions normally go in **header files** (the compiler needs the full body to instantiate) |
| Drawback | **Code bloat** (a copy per type) and long error messages |
| Requirement on `T` | It must support the operations used (`>` for `maxOf`); otherwise a compile error |
| STL | `vector<T>`, `list<T>`, `map<K,V>`, `stack<T>`, `sort()` are all templates |
| **Java generics** | Use **type erasure** (one compiled class, no primitives such as `List<int>`). C++ templates create a **separate** class per type. |

## 10.6 The Standard Template Library (STL)

The STL is a library of **generic** (template based) containers and algorithms. Three parts work together:

| Part | Role | Examples |
|---|---|---|
| **Containers** | Store data | `vector`, `list`, `deque`, `stack`, `queue`, `priority_queue`, `set`, `map`, `unordered_map` |
| **Iterators** | Generalised pointers that walk a container | `begin()`, `end()`, `++it`, `*it` |
| **Algorithms** | Functions that work on any range of iterators | `sort`, `find`, `count`, `reverse`, `max_element`, `binary_search` |

| Container | Inside | Access | Insert/erase | Ordered? |
|---|---|---|---|---|
| `vector` | Dynamic array | O(1) by index | O(1) amortised at end, O(n) in middle | Insertion order |
| `list` | Doubly linked list | O(n) | O(1) anywhere (with iterator) | Insertion order |
| `deque` | Blocks of arrays | O(1) | O(1) at both ends | Insertion order |
| `set` / `map` | Balanced BST (red black) | O(log n) | O(log n) | **Sorted by key**, unique keys |
| `unordered_map` | Hash table | O(1) average | O(1) average | Not ordered |
| `stack`, `queue` | Adapters over `deque` | top/front only | O(1) | |
| `priority_queue` | Binary **max heap** | top O(1) | O(log n) | Largest first |

```cpp
#include <vector>
#include <algorithm>
#include <map>
std::vector<int> v = {5, 2, 9, 1};
std::sort(v.begin(), v.end());              // 1 2 5 9
auto it = std::find(v.begin(), v.end(), 9); // iterator to 9
std::map<std::string, int> marks;
marks["Ali"] = 82;                          // inserts or updates
for (const auto& [name, m] : marks) std::cout << name << " " << m << "\n";
```
- Iterators can be **invalidated**: after `push_back` causes a `vector` to grow, old iterators and pointers into it are no longer safe.
- STL algorithms are **generic**: `sort` works on `vector<int>`, `vector<string>`, or any type with `operator<`.

**Exam tips:** sorted unique keys → `set`/`map`; fastest lookup without order → `unordered_map`; "give me the largest each time" → `priority_queue`.

## 10.7 Quick Revision Box

- `template <typename T>` before a function or class creates a generic blueprint.
- Function templates **deduce** `T`; class templates need `Stack<int>`.
- One copy of source, **one instantiation per type** at compile time.
- Non-type parameters (`int N`) and **specialization** (`template <>`) customize behaviour.
- Generic code = reusable and type-safe, with no run-time cost.

---

# 11. Exception Handling

## 11.1 The Big Idea

An **exception** is an **unexpected problem at run time** (divide by zero, file missing, bad input). **Exception handling** separates the **normal code** from the **error-handling code**, so errors cannot be silently ignored.

### Analogy: Fire alarm

A smoke detector (**throw**) raises an alarm. The building's emergency team (**catch**) deals with it. Normal work is not mixed with fire-fighting instructions.

## 11.2 The Three Keywords

| Keyword | Role |
| --- | --- |
| `try` | Block of code that **might** cause an error |
| `throw` | **Raises** (signals) an exception object |
| `catch` | **Handles** the exception, placed right after `try` |

```cpp
double divide(int a, int b) {
    if (b == 0) throw runtime_error("Division by zero");
    return (double)a / b;
}

int main() {
    try {
        cout << divide(10, 2) << endl;
        cout << divide(5, 0) << endl;          // throws here
        cout << "not printed\n";               // skipped
    }
    catch (const exception& e) {
        cout << "Error: " << e.what() << endl;
    }
    cout << "done";
}
```

**Output:**

```
5
Error: Division by zero
done
```

After the `throw`, the rest of the `try` block is **skipped**. After the `catch` finishes, the program **continues normally** after the whole try/catch structure.

## 11.3 How Catching Works

- Handlers are checked **top to bottom**; the **first match** wins.
- Matching is **strict**: `throw 5;` is **not** caught by `catch (double)`. If nothing matches, the program calls `std::terminate()` and **aborts**.
- `catch (...)` catches **anything**; put it **last**.
- **Catch derived before base**, otherwise the base handler grabs everything.
- **Catch by `const` reference** (`const exception& e`) to avoid slicing and copying.

```cpp
try { throw 3.5; }
catch (int x)    { cout << "int"; }
catch (double d) { cout << "double"; }      // <- chosen
catch (...)      { cout << "other"; }
```

**Output:** `double`

## 11.4 Stack Unwinding

When an exception is thrown, C++ leaves each function **one by one**, **destroying all local objects** (destructors run), until a matching `catch` is found.

```cpp
class R { public: R() { cout << "acquire\n"; } ~R() { cout << "release\n"; } };
void f() { R r; throw 1; }
int main() {
    try { f(); }
    catch (int) { cout << "caught\n"; }
}
```

**Output:**

```
acquire
release
caught
```

This is why **RAII** (resources owned by objects such as smart pointers, `ifstream`, `vector`) is safe: destructors free them even when errors occur. Raw `new` without `delete` in the same path would **leak**.

## 11.5 Standard Exceptions (`<stdexcept>`)

```
exception
 ├── logic_error
 │     ├── invalid_argument
 │     ├── out_of_range          (vector::at, string::at)
 │     └── length_error
 ├── runtime_error
 │     ├── overflow_error
 │     └── underflow_error
 ├── bad_alloc                    (new failed)
 └── bad_cast                     (dynamic_cast failed)
```

- `e.what()` returns the error message.
- `v[10]` on a vector does **no** check; `v.at(10)` **throws** `out_of_range`.
- Integer **division by zero** and **null-pointer dereference** do **not** throw C++ exceptions; you must check yourself.

## 11.6 Custom Exceptions, Rethrow and `noexcept`

```cpp
class NegativeAge : public exception {
public:
    const char* what() const noexcept override { return "Age cannot be negative"; }
};
void setAge(int a) { if (a < 0) throw NegativeAge(); }

try { setAge(-5); }
catch (const NegativeAge& e) { cout << e.what(); }       // Age cannot be negative
```

- **Rethrow:** inside a `catch`, write `throw;` (no operand) to pass the **same** exception upward.
- `noexcept` promises a function will not throw; if it does, the program terminates.
- **Never let a destructor throw** (if it happens during unwinding, the program terminates).
- C++ has **no `finally`** block. Java/C# do: `finally` always runs. In C++ use destructors (RAII).

## 11.7 Exceptions vs Error Codes

|  | Error codes | Exceptions |
| --- | --- | --- |
| Can be ignored by caller | Yes (easy to forget) | No (propagates until handled) |
| Normal code clean | No (checks after every call) | Yes |
| Performance | Cheap | Costly **only when thrown** |
| Good for | Expected, frequent "failures" | Truly exceptional problems |

## 11.8 Quick Revision Box

- `try` (risky code) → `throw` (signal) → `catch` (handle).
- First matching handler wins; **no implicit conversions**; `catch(...)` last; derived before base.
- Catch by **`const&`**; `throw;` rethrows.
- **Stack unwinding** destroys locals; use **RAII** to avoid leaks.
- Unhandled exception → `terminate()`. `at()` throws; `[]` does not.
- Never throw from destructors; C++ has no `finally`.

---

# 12. Sample MCQs (20)

**Q1.** Which keyword enables **run-time** polymorphism in C++? A) `static`  B) `virtual`  C) `inline`  D) `friend` **Answer: B.** Virtual functions are bound at run time through the vtable.

**Q2.** What is the output?

```cpp
class B { public: void f() { cout << "B"; } };
class D : public B { public: void f() { cout << "D"; } };
B* p = new D;  p->f();
```

A) B  B) D  C) BD  D) Compile error **Answer: A.** `f` is not virtual, so the **pointer type** (`B*`) decides.

**Q3.** What is the default access of members in a `class`? A) public  B) protected  C) private  D) friend **Answer: C.** (For a `struct` it is public.)

**Q4.** Which of the following is **not** inherited by a derived class? A) Public member functions  B) Protected data  C) Constructors  D) Static data members **Answer: C.** Constructors, destructors and assignment operators are not inherited.

**Q5.** In `class D : public B`, which runs first when a `D` object is created? A) D's constructor  B) B's constructor  C) D's destructor  D) Both at once **Answer: B.** The base is constructed first.

**Q6.** A `static` member function can directly access: A) Any member  B) Only static members  C) Only private members  D) Only `this` **Answer: B.** It has no `this` pointer.

**Q7.** Which operator **cannot** be overloaded? A) `+`  B) `[]`  C) `::`  D) `<<` **Answer: C.** Also `.`, `.*`, `?:`, `sizeof`.

**Q8.** Which is the correct syntax of a pure virtual function? A) `virtual void f() {}`  B) `void f() = 0;`  C) `virtual void f() = 0;`  D) `abstract void f();` **Answer: C.**

**Q9.** If the part **cannot exist** without the whole (e.g., House and Room), the relationship is: A) Association  B) Aggregation  C) Composition  D) Inheritance **Answer: C.** The part's lifetime is bound to the whole.

**Q10.** What happens if you write `Shape s;` where `Shape` has a pure virtual function? A) Works normally  B) Compile-time error  C) Run-time error  D) `s` becomes null **Answer: B.** Abstract classes cannot be instantiated.

**Q11.** The copy constructor is called when: A) An object is passed **by value** to a function  B) An object is passed by reference  C) A pointer is copied  D) A destructor runs **Answer: A.** (Also when returning by value or writing `Box c = b;`.)

**Q12.** What is the output?

```cpp
class A { public: A() { cout << "1"; } ~A() { cout << "2"; } };
int main() { A a; A b; }
```

A) 1212  B) 1122  C) 2211  D) 12 **Answer: B.** Construct a, construct b, destroy b, destroy a: `1 1 2 2`.

**Q13.** `catch (...)` is used to: A) Catch only integers  B) Catch any exception  C) Ignore `throw`  D) Rethrow **Answer: B.** It must be placed last.

**Q14.** Which declares a function template? A) `template T f(T a)`  B) `template <typename T> T f(T a)`  C) `T template f(T a)`  D) `generic <T> T f(T a)` **Answer: B.**

**Q15.** What is the output?

```cpp
class C { public: static int n; C() { n++; } };
int C::n = 0;
int main() { C a, b, c; cout << C::n; }
```

A) 0  B) 1  C) 3  D) Compile error **Answer: C.** One shared `n`, incremented by three constructors.

**Q16.** A `friend` function: A) Is a member of the class  B) Can access private members but is not a member  C) Is inherited  D) Always has `this` **Answer: B.** Friendship is not inherited, mutual or transitive.

**Q17.** The diamond problem in multiple inheritance is solved by: A) `static` inheritance  B) Virtual inheritance  C) Friend classes  D) Templates **Answer: B.** `class B : virtual public A`.

**Q18.** Which of these **can** be declared `virtual`? A) Constructor  B) Static function  C) Destructor  D) Friend function **Answer: C.** Base-class destructors should be virtual.

**Q19.** What happens here?

```cpp
try { throw 5; }
catch (double d) { cout << "caught"; }
```

A) Prints `caught`  B) Prints nothing, runs normally  C) Program terminates (uncaught exception)  D) Compile error **Answer: C.** No implicit conversion from `int` to `double` in catch matching, so `terminate()` is called.

**Q20.** Members are initialized in the order of: A) The initializer list  B) Alphabetical order  C) Their declaration in the class  D) Their size **Answer: C.** Keep the list in the same order to avoid confusion.

---

# 13. Master Fact Sheet

| Topic | Key Facts |
| --- | --- |
| Polymorphism | Compile-time = overloading/templates; run-time = `virtual` + base pointer/reference. `override`, virtual destructor, slicing with by-value copies. |
| Classes & objects | Class = blueprint, object = instance. `class` default private, `struct` default public. `this`, `const` member functions, `::` outside definitions. |
| Constructors & destructors | No return type; overloadable; destructor `~X()` is unique. Base → derived construction, reverse destruction. Deep copy for pointers; Rule of Three/Five. |
| Encapsulation | `private` < `protected` < `public`. Hide data, validate in setters. `friend` is not inherited/mutual/transitive. |
| Static members | One copy per class; defined outside (or `inline`); static functions have no `this`; `Class::member`. |
| Overloading | Same name, different parameters (not return type); compile time. Not overloadable: `::` `.` `.*` `?:` `sizeof`. Postfix `++` takes `int`. |
| Composition / aggregation | Has-a. Composition: member object, dies with the whole (◆). Aggregation: pointer/reference, independent (◇). |
| Inheritance | Is-a. Constructors not inherited. Base-class init through initializer list. Diamond → `virtual` inheritance. Types: single, multilevel, multiple, hierarchical, hybrid. |
| Abstract / interface | `= 0` makes a class abstract; no instances, pointers OK; derived must override all. Interface = all pure virtual, no data. |
| Templates | `template <typename T>`; instantiated at compile time; function templates deduce `T`, class templates need `<type>`; headers; specialization `template <>`. |
| Exceptions | `try`/`throw`/`catch`; first match wins, no conversions; `catch(...)` last; catch by `const&`; stack unwinding + RAII; `at()` throws, `[]` does not. |
| The 4 pillars | Encapsulation, Abstraction, Inheritance, Polymorphism. |
