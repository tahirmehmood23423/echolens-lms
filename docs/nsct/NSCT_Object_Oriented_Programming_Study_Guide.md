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

You write one line, such as `s->draw();`, and it draws a circle, a square or a triangle depending on what `s` really points to. The calling code does not need an `if` for every kind of shape. That is why polymorphism matters so much in real programs: you can add new kinds of objects later **without editing the code that uses them**.

### Analogy: The "Play" button

The Play button on a TV remote, a music app and a game console looks the same, but each device does something different when you press it. Same message, different response.

Notice that **you** (the caller) only know "this thing has a Play button". You do not need to know which device it is. In C++ the "Play button" is a function declared in a base class, and each device is a derived class that supplies its own version.

> **How to study this chapter:** for every code box, cover the output, decide two things on paper (1. what is the **pointer/reference type**? 2. what is the **real object type**?) and then predict which function runs. That one habit answers most NSCT questions on this topic.

## 1.2 Two Kinds of Polymorphism

| Type | Also called | Decided | Achieved by |
| --- | --- | --- | --- |
| **Compile-time** | static binding, early binding | by the compiler | function/operator overloading, templates |
| **Run-time** | dynamic binding, late binding | while the program runs | **virtual functions** + base-class pointer/reference |

### Why are there two kinds?
Sometimes the compiler already has all the information it needs. In `print(3.5)` it can see the argument is a `double`, so it picks `print(double)` before the program ever runs. Other times the information only exists while the program runs: in `shapes[i]->draw()` the object at position `i` might have been chosen by the user a second ago. Then the decision **must** wait until run time.

### Worked example: compile-time polymorphism (overloading)
```cpp
void print(int x)    { cout << "int "; }
void print(double x) { cout << "double "; }

print(7);     // int     (decided by the compiler from the argument type)
print(7.5);   // double
```

### Worked example: compile-time polymorphism (template)
```cpp
template <typename T>
T biggest(T a, T b) { return a > b ? a : b; }

cout << biggest(3, 9);      // 9    compiler makes an int version
cout << biggest(2.5, 1.5);  // 2.5  compiler makes a double version
```
The compiler writes a separate copy of `biggest` for each type it sees. No table lookup happens at run time.

### Two words you need: static type and dynamic type
```cpp
Shape* p = new Circle;
```
- The **static type** of `*p` is `Shape`: it is what the declaration says, and the compiler can see it.
- The **dynamic type** of `*p` is `Circle`: it is what the object really is, known only while running.

Non-virtual calls use the **static** type. Virtual calls use the **dynamic** type.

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

### Trace it step by step
| i | Static type of `*s[i]` | Real object | `draw` virtual? | Runs |
| --- | --- | --- | --- | --- |
| 0 | Shape | Circle | yes | `Circle::draw` |
| 1 | Shape | Square | yes | `Square::draw` |

Same line of code (`s[i]->draw()`), two different results: that is polymorphism.

### Why does it work like this?
Without `virtual`, the compiler must choose the function while compiling. All it can see is `Shape*`, so it hard-codes a call to `Shape::draw`. With `virtual`, the compiler instead writes "look inside the object to find which `draw` to call". The object knows its own class, so the right version runs.

### Worked example: one pointer, two objects
```cpp
Shape* p = new Shape;
p->draw();          // Shape
delete p;
p = new Circle;     // same pointer, now points to a Circle
p->draw();          // Circle
delete p;
```
The pointer type never changed (`Shape*`). Only the object changed, and with a virtual function that is all that matters.

### Worked example: virtual and non-virtual in the same class
```cpp
struct A {
    virtual void f() { cout << "Af "; }
    void g()         { cout << "Ag "; }   // NOT virtual
};
struct B : A {
    void f() override { cout << "Bf "; }
    void g()          { cout << "Bg "; }
};

A* p = new B;
p->f();    // Bf   virtual: real object (B) decides
p->g();    // Ag   non-virtual: pointer type (A*) decides
```
Decide **function by function**. Being in the same class as a virtual function does not make `g()` virtual.

### Worked example: a base function that calls a virtual function
```cpp
struct Report {
    void print() { cout << "[" ; body(); cout << "]"; }   // not virtual
    virtual void body() { cout << "empty"; }
};
struct Sales : Report {
    void body() override { cout << "sales"; }
};

Sales s;
s.print();    // [sales]
```
`print()` is not virtual, so `Report::print` runs. But inside it, `body()` is really `this->body()`, and `this` points to a `Sales` object, so the virtual call reaches `Sales::body`. This "fixed outline, changeable step" design is called the **template method** pattern.

## 1.4 How It Works: vtable and vptr

- Each class with virtual functions has a hidden table of function addresses: the **vtable**.
- Each object carries a hidden pointer, the **vptr**, to its class's vtable.
- A virtual call follows `object → vptr → vtable → correct function`.
- Cost: a little extra memory per object (one pointer) and one extra indirection per call.

### Picture it
| Class | vtable slot 0 (`draw`) | vtable slot 1 (destructor) |
| --- | --- | --- |
| Shape | `&Shape::draw` | `&Shape::~Shape` |
| Circle | `&Circle::draw` | `&Circle::~Circle` |
| Square | `&Square::draw` | `&Square::~Square` |

For `s[0]->draw()` the compiler writes: "read the vptr inside `*s[0]`, go to slot 0, call that address". `s[0]` is a Circle, its vptr points to Circle's table, slot 0 holds `Circle::draw`.

### Analogy: the restaurant menu card
Every table in a restaurant (every **object**) has a small card telling the waiter which menu to use (the **vptr**). The menus themselves (the **vtables**) are printed once per restaurant section (once per **class**). Adding more tables means more cards, not more menus.

### Worked example: counting tables and pointers
A program creates 1,000 `Circle` objects and 500 `Square` objects.
- vtables: **one** for Circle, **one** for Square (plus one for Shape) — per class.
- vptrs: **1,500**, one inside each object — per object.

### Worked example: object size (typical 64-bit system, 8-byte pointers)
```cpp
struct Plain { int a; void f() {} };            // sizeof = 4
struct Poly  { int a; virtual void f() {} };    // sizeof = 16
```
`Poly` holds an 8-byte vptr plus a 4-byte `int`, and the size is padded up to a multiple of 8, giving 16. Adding **more** virtual functions does not add more vptrs: the table gets longer, the object does not.

### Worked example: building a derived vtable
`Base` has three virtual functions `a()`, `b()`, `c()`. `Derived` overrides `b()` and adds a new virtual `d()`.

| Slot | Base vtable | Derived vtable |
| --- | --- | --- |
| 0 | `Base::a` | `Base::a` (inherited) |
| 1 | `Base::b` | `Derived::b` (replaced) |
| 2 | `Base::c` | `Base::c` (inherited) |
| 3 | — | `Derived::d` (new) |

Overriding **replaces** a slot; a new virtual function **adds** a slot.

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

### `override`: let the compiler catch your mistake
```cpp
struct Base { virtual void show() const { cout << "B"; } };
struct Der  : Base { void show() { cout << "D"; } };   // forgot const!

Base* p = new Der;
p->show();     // prints B
```
`Der::show()` is not `const`, so its signature differs. It does **not** override; it is a brand new function that **hides** the base one. The program compiles and silently prints `B`. Writing `void show() override` would turn this silent bug into a **compile error**. That is the whole point of `override`.

### `final` in two places
```cpp
struct Logger final { };              // no class may inherit from Logger
struct Pay {
    virtual void audit() final { }    // no derived class may override audit()
    virtual void fee() { }            // fee() can still be overridden
};
```

### Virtual destructor: trace the order
```cpp
struct Base { virtual ~Base() { cout << "~B "; } };
struct Der : Base { ~Der() { cout << "~D "; } };

Base* p = new Der;
delete p;          // ~D ~B
```
Because `~Base` is virtual, `delete p` starts at the real object's destructor (`~Der`), and destruction then runs back up to the base. Without `virtual`, the program has **undefined behaviour**; in practice usually only `~B` runs and anything `Der` owned (memory, files) leaks.

**Why destructors run derived first:** the derived part was built last, on top of the base part, and it may use base members while cleaning up. So it is destroyed first, like taking plates off a stack from the top.

### Virtual is inherited (even without the keyword)
```cpp
struct A { virtual void f() { cout << "A"; } };
struct B : A { void f() { cout << "B"; } };   // still virtual
struct C : B { void f() { cout << "C"; } };   // still virtual

B* p = new C;
p->f();      // C
```
If a class in the middle does **not** override, the nearest version above it is used: with `struct C : B {}` (no `f`), `p->f()` would print `B`.

### Why can't constructors be virtual?
A virtual call needs the object's vptr to pick the function. While the constructor runs, the object is still being built and its type is exactly what is being constructed. There is nothing to "look up" yet. (`static` functions have no object at all, and friend functions are not members, so neither can be virtual either.)

### Virtual call inside a constructor: trace it
```cpp
struct Base {
    Base() { hello(); }
    virtual void hello() { cout << "Base "; }
};
struct Der : Base {
    void hello() override { cout << "Der "; }
};

Der d;        // prints Base
d.hello();    // prints Der
```
| Step | Part being built | vptr points to | `hello()` runs |
| --- | --- | --- | --- |
| 1. `Base()` body | Base part | Base's vtable | `Base::hello` |
| 2. `Der()` body | Der part | Der's vtable | — |
| 3. `d.hello()` | finished object | Der's vtable | `Der::hello` |

The same thing happens in reverse in destructors: once `~Der` has finished, the object is "only a Base" again, so a virtual call inside `~Base` runs `Base`'s version.

### Default arguments are chosen by the pointer type
```cpp
struct Base { virtual void f(int x = 1) { cout << "B" << x << " "; } };
struct Der  : Base { void f(int x = 2) override { cout << "D" << x << " "; } };

Der d;
Base* p = &d;
d.f();      // D2   static type Der: default 2, body Der
p->f();     // D1   static type Base: default 1, body Der
```
The **body** is picked at run time, but the **default value** is pasted in by the compiler from the static type. Mixing them gives `D1`. Rule of thumb: never change default arguments in an override.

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

### Why does it work like this?
A `Shape` variable has room for exactly one `Shape`. When you copy a `Circle` into it, the extra Circle data has nowhere to go, so it is dropped. The new object is created by `Shape`'s copy constructor, so it gets **Shape's** vptr. A reference or pointer, on the other hand, makes no copy: it just refers to the original Circle.

### Analogy: photocopying a coloured page on a black-and-white copier
The copy (`s`) keeps the shape of the text, but the colour (the Circle part) is gone for good. Looking at the original through a window (a reference) still shows the colour.

### Worked example: slicing hides in containers
```cpp
vector<Shape> v;           // stores Shape objects by value
v.push_back(Circle());     // the Circle is sliced into a Shape
v[0].draw();               // Shape

vector<unique_ptr<Shape>> w;          // stores pointers
w.push_back(make_unique<Circle>());   // no slicing
w[0]->draw();                         // Circle
```

### Worked example: a pointer cannot undo slicing
```cpp
Circle c;
Shape s = c;     // already sliced
Shape* p = &s;   // p points to the Shape copy, not to c
p->draw();       // Shape
```
Using a pointer only helps if it points at the **original** derived object.

## 1.7 Overriding vs Overloading vs Hiding

|  | Overriding | Overloading | Hiding |
| --- | --- | --- | --- |
| Where | Base ↔ derived | Same class/scope | Derived hides base name |
| Signature | Same | Different parameters | Different (or non-virtual) |
| Binding | Run time (if `virtual`) | Compile time | Compile time |

### Worked example: hiding by name
```cpp
struct Base { void f(int x)    { cout << "B" << x; } };
struct Der  : Base { void f(double x) { cout << "D" << x; } };

Der d;
d.f(3);      // D3  Der::f hides every Base::f, so 3 becomes 3.0
```
C++ looks up the **name** first. It finds `f` in `Der` and stops looking, so `Base::f(int)` is never even considered, even though it would be a better match. To bring the base versions back into the overload set, add `using Base::f;` inside `Der`; then `d.f(3)` prints `B3`.

### Worked example: overloading is decided before overriding
```cpp
void show(Shape*)  { cout << "S "; }
void show(Circle*) { cout << "C "; }

Shape* p = new Circle;
show(p);       // S       overload chosen from static type Shape*
p->draw();     // Circle  virtual call chosen from real object
```
Choosing between overloads is always done by the compiler from the static types of the arguments. Only the virtual call looks at the real object.

## 1.8 Polymorphism in Java and Python (for comparison)

**Java** (labelled Java): every non-static, non-private, non-final method is virtual automatically. There is no `virtual` keyword, and objects are always used through references, so slicing cannot happen.
```java
class Animal { String sound() { return "..."; } }
class Dog extends Animal { String sound() { return "Woof"; } }
Animal a = new Dog();
System.out.println(a.sound());   // Woof
```
Two Java traps: **fields are not polymorphic** (`a.x` uses the reference type), and `private` and `static` methods are not overridden.

**Python** (labelled Python): every method call is looked up on the real object at run time, so all methods behave like virtual functions. Python has **no overloading**: a second `def` with the same name simply replaces the first.

## 1.9 Common Mistakes to Avoid
1. **Forgetting `virtual` in the base class:** writing `virtual` only in the derived class does not help calls made through a base pointer; the base declaration decides.
2. **Calling through an object instead of a pointer/reference:** `Shape s = c; s.draw();` slices and always runs `Shape::draw`.
3. **Signature drift without `override`:** a missing `const` or `int` vs `long` creates a new hiding function, and the base version runs silently. Always write `override`.
4. **No virtual destructor in a polymorphic base:** `delete basePtr;` is then undefined behaviour and usually leaks the derived part.
5. **Expecting derived behaviour in a constructor:** a virtual call inside a base constructor runs the base version.
6. **Changing default arguments in an override:** the default comes from the pointer type, the body from the object, so you get a mix.
7. **Thinking a different parameter list overrides:** it hides (or overloads), it does not override.
8. **Assuming more virtual functions make objects bigger:** there is still only one vptr per object; only the class's vtable grows.

## 1.10 Check Yourself (answers below)
1. `Shape* p = new Square;` What are the static and dynamic types of `*p`?
2. `draw()` is virtual. What does `Circle c; Shape s = c; s.draw();` print?
3. A class has one `int` and three virtual functions. What is a typical `sizeof` on a 64-bit system?
4. `Base` has `virtual void f(int)`. `Der` declares `void f(long)`. Is that overriding, overloading or hiding?
5. `Base` has a virtual destructor printing `~B` and `Der`'s destructor prints `~D`. What does `Base* p = new Der; delete p;` print?
6. Why can a constructor never be virtual?

**Answers:**

1. Static type `Shape` (from the declaration), dynamic type `Square` (the real object).
2. `Shape`, because `s` is a sliced copy, a real `Shape` object.
3. `16`: one 8-byte vptr plus a 4-byte int, padded to 16. Extra virtual functions add vtable slots, not object bytes.
4. Hiding: the parameter type differs, so `Der::f(long)` hides `Base::f(int)`. Through a `Base*`, `Base::f` still runs.
5. `~D ~B`: the derived destructor first, then the base one.
6. A virtual call uses the object's vptr to find the function, but during construction the object's final type is not built yet, so there is nothing to look up. The type being created is always known exactly at the point of construction.

## 1.11 Quick Revision Box

- Run-time polymorphism needs: **inheritance + virtual function + base pointer/reference**.
- Without `virtual`, the **pointer type** decides; with `virtual`, the **object type** decides.
- Use `override`; make base destructors `virtual`.
- vtable = per class; vptr = per object.
- Passing by value causes **slicing**.
- Compile-time polymorphism = overloading, operator overloading, templates; run-time = virtual functions.
- Virtual calls inside constructors/destructors run the version of the class being built or destroyed.
- Default arguments come from the static (pointer) type; the function body comes from the object.
- A different signature **hides**; `using Base::f;` brings hidden base overloads back.
- `final` stops overriding (function) or inheriting (class). Constructors, `static` and friend functions cannot be virtual.
- Java methods are virtual by default (fields, `private` and `static` methods are not); Python looks every method up at run time and has no overloading.

---

# 2. Classes and Objects

## 2.1 The Big Idea

A **class** is a **user-defined type** that bundles **data (members)** and **functions (methods)** that work on that data. An **object** is a **real instance** of a class that occupies memory.

Think of it this way:
- `int` is a type built into C++. You make variables of it: `int x;`.
- A class is a type **you** build. You make objects of it: `Student a;`.
- The class says **what every object has** (data) and **what every object can do** (functions). Each object then holds its **own values**.

### Analogy: Blueprint and house

A blueprint (class) describes rooms and doors but nobody lives in it. From one blueprint you can build many houses (objects), each with its own furniture (data) but the same layout.

### Why does it work like this?
Before classes, data sat in one place and the functions that changed it sat somewhere else. Any function could change any data, so mistakes spread. A class puts the data and the only functions allowed to change it **in one box**. The box has a lid (`private`) and a few buttons on the outside (`public` functions). Users press the buttons; they cannot reach inside.

> **How to study this chapter:** for each code box, cover the output, trace it on paper (write down every object and its data members), then check. Most NSCT questions on this topic are "what does it print" or "why does it not compile".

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

### Worked example: tracing the objects
Draw one box per object and fill it in as each line runs.

| Line | Object a (name, marks) | Object b (name, marks) |
|------|------------------------|------------------------|
| `Student a, b;` | ("", ?) | ("", ?) |
| `a.set("Ali", 80);` | ("Ali", 80) | ("", ?) |
| `b.set("Sara", 92);` | ("Ali", 80) | ("Sara", 92) |
| `a.show();` | prints `Ali: 80` | unchanged |
| `b.show();` | unchanged | prints `Sara: 92` |

(`?` means not set yet; reading it would give a garbage value, because `marks` has no starting value.)

### Why are the functions shared but the data separate?
The code of `show()` is the same for every student, so keeping one copy saves memory. The data is different for every student, so each object needs its own. When you call `a.show()`, the compiler quietly passes the address of `a` to the shared code, so `show()` knows whose `name` and `marks` to print. That hidden address is the **`this` pointer** (section 2.3).

### Worked example: objects really are independent
```cpp
class Lamp {
    bool on = false;
public:
    void toggle() { on = !on; }
    bool isOn() const { return on; }
};
Lamp a, b;
a.toggle();      // a: true
a.toggle();      // a: false
b.toggle();      // b: true
cout << a.isOn() << b.isOn();   // 01
```
`a` was toggled twice and is back to `false`; `b` was toggled once. `cout` prints a `bool` as `0` or `1`.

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

### Dot vs arrow, step by step
`p->x` is just a short way to write `(*p).x`: first follow the pointer, then pick the member.
```cpp
class P { public: int x = 3; };
P obj;
P* p = &obj;
p->x = 8;          // same as (*p).x = 8; changes obj.x
cout << obj.x;     // 8
```
Writing `p.x` is a compile error, because `p` is a pointer, not an object. Writing `*p.x` is also wrong: `.` binds tighter than `*`, so it means `*(p.x)`. That is why the brackets in `(*p).x` are needed.

### Defining outside the class: the exact shape
```
return-type  ClassName::functionName(parameters) const { ... }
```
- The return type comes **first**.
- `ClassName::` tells the compiler "this belongs to the class".
- If the declaration has `const`, the definition must repeat it.
- Forget `ClassName::` and you have written a **free function**, which cannot use the members (and cannot be `const`).

### The `this` pointer: why it is needed
Analogy: a teacher (the shared function) marks many copies of a test. Each copy has the student's name written on top (`this`), so the teacher always knows whose paper is being marked.

**Name clash trap:**
```cpp
class Emp {
    string name;
public:
    void set(string name) { name = name; }        // BUG: parameter = parameter
    // void set(string name) { this->name = name; }   // FIX
    string get() const { return name; }
};
Emp e;
e.set("Ali");
cout << "[" << e.get() << "]";   // prints []
```
Inside `set`, the parameter `name` hides the member `name`. So `name = name` copies the parameter onto itself, and the member stays an empty string. `this->name` means "the member of this object", which fixes it.

**`this` holds the object's address**, so you can compare it:
```cpp
class A { public: bool same(A* p) { return this == p; } };
A x, y;
cout << x.same(&x) << x.same(&y);   // 10
```

### Global vs member names with `::`
A leading `::` with no class name means **global scope**:
```cpp
int v = 100;
class B { int v = 1; public: int f(); };
int B::f() { return v + ::v; }    // member v (1) + global v (100) = 101
```

### Struct in C++ vs struct in C
In C++ a `struct` is a full class: it can have member functions, `private` sections, constructors and so on. Only the **default** access differs.
```cpp
struct Pt {
    int x = 2;
    int twice() const { return 2 * x; }    // fine in C++
};
Pt p; p.x = 5;
cout << p.twice();   // 10
```
**C language:** a C `struct` can hold **data only**. The same code with `twice()` inside the struct does **not compile** as C, and C has no `private` at all.

### Default access in action
```cpp
class Tank { int litres; };      // no label → private
Tank t;
t.litres = 40;                   // COMPILE ERROR: litres is private

struct Jug { int litres; };      // no label → public
Jug j;
j.litres = 40;                   // OK
```

### Arrays of objects and pointers to objects
```cpp
class Cell { public: int v; };
Cell row[3];                          // three separate objects
for (int i = 0; i < 3; i++) row[i].v = i * i;   // 0, 1, 4
```
Pointer arithmetic on objects moves by **whole objects**, not bytes:
```cpp
class N { public: int v; };
N a[3] = {{4}, {5}, {6}};
N* p = a;          // points at a[0]
p++;               // now at a[1]
cout << p->v + (p + 1)->v;   // 5 + 6 = 11
```
A pointer to an object made with `new`:
```cpp
class Acc {
    int b = 100;
public:
    void wd(int a) { if (a <= b) b -= a; }
    int bal() const { return b; }
};
Acc* p = new Acc;
p->wd(30);         // b = 70
p->wd(90);         // 90 > 70, refused, b stays 70
cout << p->bal();  // 70
delete p;          // objects made with new must be deleted
```

| Call | Check `a <= b` | b after |
|------|----------------|---------|
| start | | 100 |
| `wd(30)` | 30 <= 100 true | 70 |
| `wd(90)` | 90 <= 70 false | 70 |

### Copy vs pointer: two different things
```cpp
class P { public: int x; };
P a; a.x = 1;
P b = a;        // b is a NEW object, a copy of a
b.x = 5;        // changes b only
P* q = &a;      // q is the address of a, not a copy
q->x += 10;     // changes a
cout << a.x << " " << b.x;   // 11 5
```
**Java difference:** in Java, `P b = a;` copies the **reference**, so `a` and `b` are the same object. In C++, copying an object variable makes a **separate object**.

**Java difference (arrays):** `Box[] arr = new Box[2];` in Java makes two `null` references and no objects. In C++, `Box arr[2];` builds two real objects at once.

### Why is an empty class 1 byte?
If `sizeof(Empty)` were 0, then in `Empty arr[10];` every element would sit at the same address, and `&arr[0] == &arr[1]` would be true for two different objects. C++ promises every object a unique address, so the minimum size is 1 byte.
```cpp
class E {};
E arr[10];
cout << sizeof(arr) << " " << (&arr[1] != &arr[0]);   // 10 1
```

### Why "inline" for functions defined inside the class?
A class is usually written in a header file, and many `.cpp` files include it. A normal function defined in a header would then be defined many times, and the linker would complain. Functions defined **inside** the class are implicitly `inline`, which allows these identical repeated definitions. The compiler may also paste the body at each call. Nothing is added to the objects.

## 2.4 Class vs Struct vs Object

| Term | Meaning |
| --- | --- |
| Class | Blueprint, no memory used until an object exists (except static members) |
| Object | Instance in memory with its own data |
| Struct | Same as a class, but default access is public |

### Worked example: what does an object's size count?
`sizeof` counts **only the non-static data members** (plus padding). Member functions are shared code and add nothing. Static data members are stored once for the whole class, outside every object.

| Class | Data per object | sizeof (4-byte int, 8-byte double) |
|-------|-----------------|-----------------------------------|
| `class E {};` | none | 1 (empty class rule) |
| `class A { int x; void f(); void g(); };` | one int | 4 |
| `class S { int stock; static int shops; };` | one int (static is not stored in the object) | 4 |
| `class Pt { double x, y; double len() const; };` | two doubles | 16 |
| `Pt pts[100];` | 100 objects | 1600 |

**Padding:** the size of a class is rounded up to a multiple of its largest member's alignment. With 8-byte alignment:

| Member order | Bytes used | Padding | sizeof |
|--------------|-----------|---------|--------|
| `double, int, char` | 8 + 4 + 1 = 13 | 3 at the end | 16 |
| `int, double, char` | 4 + (4 pad) + 8 + 1 | 4 in the middle + 7 at the end | 24 |

So one million `double, int, char` objects need about 16 × 1,000,000 = 16,000,000 bytes (16 MB).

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

### Why must it return `Counter&`?
Each `.add()` in the chain is called on whatever the previous call returned.
- Return `Counter&` (a reference to `*this`) → you get **c itself** back, so every call changes c.
- Return `Counter` (by value) → you get a **copy**, so only the first call changes c.

**Trace with `Counter add()` (by value):**

| Step | Runs on | c.n | Copy's n |
|------|---------|-----|----------|
| `c.add()` | c | 1 | returns copy1 (1) |
| `.add()` | copy1 | 1 | copy1 becomes 2, returns copy2 (2) |
| `.add()` | copy2 | 1 | copy2 becomes 3, thrown away |
| `c.get()` | c | **1** | |

**A second trap: storing the result in a new variable.**
```cpp
Counter c;                // add returns Counter&
Counter d = c.add();      // c.n = 1; d is a NEW object copied from c (n = 1)
d.add().add();            // d.n = 3; c is untouched
cout << c.get() << d.get();   // 13
```
`Counter d = ...` always creates a separate object. Only `Counter& d = c.add();` would make `d` another name for `c`.

**Java note:** Java methods that `return this;` always hand back the same object, because Java objects are always used through references.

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

**Scenario walk-through:** 200 functions all read and write one global array of student records. You add a field to the record layout. Every one of the 200 functions might depend on the old layout, so any of them can break. Splitting the code into more functions does not help (they still share the data), and removing `goto` does not help either (that is structured programming, which still shares the data). Putting the records in a class with private data means only that class's methods touch the layout, so only that class needs to change.

### Advantages of object oriented design
- **Modularity:** each class is a self contained unit.
- **Encapsulation / information hiding:** internal details can change without breaking users of the class.
- **Reusability:** use existing classes through composition or inheritance.
- **Extensibility:** add new subclasses without changing existing code (polymorphism).
- **Maintainability:** bugs are usually local to one class.
- **Natural modelling:** software objects mirror real things (Student, Course, Account).
- Costs: more up front design, can be slower or heavier for very small programs.

**Example of information hiding:** a bank switches `Account`'s balance from a `double` in rupees to a `long long` in paisa. Because `balance` is private and other code only calls `deposit()` and `getBalance()`, no code outside the class changes.

### Identifying classes and their relationships (from a problem statement)
**Noun / verb analysis:**
1. Underline the **nouns** → candidate **classes** or **attributes**.
2. Underline the **verbs** → candidate **methods** (behaviour) or **relationships**.
3. Remove duplicates, vague words ("system", "information") and nouns that are just simple values (they become attributes).

**Example:** "A **university** offers many **courses**. A **student** **enrolls** in courses. Each course **has** one **teacher** and a **title**. A **department** **contains** teachers."
- Classes: University, Course, Student, Teacher, Department. `title` is an attribute of Course.
- Behaviour: `Student::enroll(Course&)`.

**Worked example 2:** "A clinic system records **patients**. A **doctor** *examines* a patient and *writes* a **prescription**. Each patient has a **name** and a **phone number**. The **system** stores **information**."

| Noun or verb | Decision | Reason |
|--------------|----------|--------|
| patient, doctor, prescription | **Class** | real things with their own data and behaviour |
| name, phone number | **Attribute** of Patient | simple values |
| system, information | **Drop** | vague words |
| examines, writes | **Methods** | `Doctor::examine(Patient&)`, `Doctor::writePrescription()` |

**Worked example 3:** "A ticket machine *sells* tickets and *prints* receipts. Each ticket has a price." The doer gets the verbs: `TicketMachine::sell()` and `TicketMachine::printReceipt()`. `price` describes a ticket, so it is an attribute of `Ticket`.

**Choosing the relationship**

| Phrase in the problem | Relationship | C++ shape |
|---|---|---|
| "**is a** kind of" (a Car is a Vehicle) | **Inheritance** | `class Car : public Vehicle` |
| "**has a / is made of**", part cannot live alone (a House has Rooms) | **Composition** | member object `Room rooms[5];` |
| "**has a**", part can live alone (a Department has Teachers) | **Aggregation** | pointer/reference to an object created elsewhere |
| "**uses / works with**" (a Student enrolls in a Course) | **Association** | pointer or reference, both live independently |
| "uses temporarily" (a Printer prints a Report) | **Dependency** | parameter of a method |

**Exam tip:** prefer **composition over inheritance** unless there is a true "is a" relationship.

### Decision steps for a relationship question
1. Can you say "X **is a** Y" and mean it? → inheritance.
2. Otherwise, does X keep Y over time? If not (only during one call) → dependency (a parameter).
3. If X keeps Y: does Y die when X dies? Yes → composition (member object). No → aggregation (pointer/reference).
4. Two objects that just work together, neither owning the other → association.

**Worked example (banking):** SavingsAccount, Account, Customer, Address.
- A savings account **is an** account → `class SavingsAccount : public Account`.
- An address is part of one customer's record only → composition (`Address addr;` inside Customer).
- A customer opens several accounts and both exist on their own → association (Customer holds pointers or references to Accounts).

**Common wrong design:** `class Car : public Engine` "to reuse start()". A car is not an engine; it **has** one. Write `class Car { Engine engine; };` and call `engine.start()`.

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

### Why does const work like this?
Inside a const member function, `this` is `const Account*`. Every member access goes through `this`, so every member is read only. That is why:
- assigning a member fails (`n++` in a const function),
- calling a non-const member function fails too, because `bump()` means `this->bump()`, and a pointer to const cannot call a non-const function. This is about constness, **not** access: private functions of the same class are always callable.

```cpp
class A {
    int n = 0;
    void bump() { n++; }
public:
    int get() const { bump(); return n; }   // ERROR: get is const, bump is not
};
```

### The const reference parameter trap
```cpp
void report(const Account& acc) {
    acc.deposit(5);          // ERROR: deposit is not const
    cout << acc.getBalance();   // OK
}
```
This is the most common place you meet the "discards qualifiers" error. It is also why **every getter that does not change the object should be marked const**: otherwise code that receives `const Account&` cannot even read it.

### Pointer to const vs const pointer
Read the type right to left.
```cpp
Account a;
const Account* p = &a;    // p points to a const Account: object read only through p
Account* const q = &a;    // q is a const pointer: q cannot move, object can change
p->getBalance();          // OK (const function)
p->deposit(5);            // ERROR
q->deposit(5);            // OK
```

### Overloading on const: which one is called?
The compiler picks the version by the constness of the object used for the call.
```cpp
class V {
    int d[3] = {1, 2, 3};
public:
    int& at(int i)             { cout << "N"; return d[i]; }
    const int& at(int i) const { cout << "C"; return d[i]; }
};
V v;
const V& r = v;
v.at(0);    // N  (non-const object)
r.at(1);    // C  (const reference)
```
If the const version returns a plain `int` (by value), then `r.at(1) = 5;` does not compile: you cannot assign to a temporary value. `v.at(1) = 5;` works because the non-const version returns `int&`.

### `mutable`: a cache inside a const function
```cpp
class Area {
    double w = 3, h = 4;
    mutable bool done = false;
    mutable double cache = 0;
    mutable int computed = 0;
public:
    double get() const {
        if (!done) { cache = w * h; done = true; computed++; }
        return cache;
    }
    int count() const { return computed; }
};
const Area a;
cout << a.get() + a.get() << " " << a.count();   // 24 1
```

| Call | done before | Action | cache | computed |
|------|-------------|--------|-------|----------|
| 1st `get()` | false | compute 3 × 4 | 12 | 1 |
| 2nd `get()` | true | return cache | 12 | 1 |

The object still *looks* the same from outside (same area), so changing the hidden cache is fine.

### A const function that returns a changed copy
```cpp
class T {
    int h = 0;
public:
    T next() const { T c = *this; c.h++; return c; }   // changes the copy only
    int get() const { return h; }
};
const T t;
cout << t.next().next().get() << t.get();   // 20
```

### Returning a big member from a getter
| Declaration | Copy? | Callers can change it? | Works on const object? |
|-------------|-------|------------------------|-------------------------|
| `const vector<int>& ids() const;` | No | No | Yes (best) |
| `vector<int> ids() const;` | Yes, whole vector | Only their copy | Yes |
| `const vector<int>& ids();` | No | No | **No** |
| `vector<int>& ids() const;` | | | **Does not compile** |

**Java note:** Java has no const member functions. `final StringBuilder sb = ...;` only stops `sb` from pointing to another object; `sb.append("b")` still changes the object.

## 2.8 Other Languages at a Glance

| Idea | C++ | Java | Python |
|------|-----|------|--------|
| Current object | `this` (pointer, hidden) | `this` (reference, hidden) | `self` (written as the first parameter) |
| `obj2 = obj1` | copies the object | copies the reference (same object) | copies the reference (same object) |
| Array of objects | `Box a[2];` builds 2 objects | `new Box[2]` holds 2 `null`s | `[Box(), Box()]` you build them |
| Read-only object | `const` object + const functions | no direct equivalent (`final` fixes only the reference) | no direct equivalent |
| Add a member at run time | not possible | not possible | allowed: `a.z = 3` adds `z` to `a` only |
| `struct` | class with public default | none | none |
| C | `struct` holds data only, no functions, no access control | | |

In Python, `c.get()` is just a short form of `C.get(c)`: the object is passed in as `self`, which is the visible version of C++'s hidden `this`.

## 2.9 Common Mistakes to Avoid
1. **Forgetting that `class` starts private:** `class T { int v; };` then `t.v = 5;` does not compile.
2. **Using `.` on a pointer:** `p.show()` fails; use `p->show()` or `(*p).show()`.
3. **Name clash without `this`:** `name = name;` in a setter assigns the parameter to itself.
4. **Chaining with return by value:** `Counter add()` makes only the first call in a chain change the object.
5. **Forgetting `Class::` outside the class:** `void show() const {...}` is a free function, not the member.
6. **Not repeating `const` in the outside definition:** the declaration and definition must match.
7. **Calling a non-const function on a const object or `const T&`:** "discards qualifiers" error.
8. **Thinking member functions add to `sizeof`:** only non-static data members (plus padding) count.
9. **Thinking an empty class is 0 bytes:** it is 1 byte.
10. **Inheriting to reuse code:** a Car is not an Engine; use composition.
11. **Turning simple values or verbs into classes:** ISBN, name, price are attributes; "sell" is a method.
12. **Assuming C++ copies behave like Java references:** `P b = a;` in C++ makes a separate object.

## 2.10 Check Yourself (answers below)
1. `class Box { int w; public: int area() const; };` Write the outside definition of `area` that returns `w * w`.
2. What does this print? `class Q { public: int n = 2; }; Q a; Q* p = &a; Q b = a; p->n = 7; cout << a.n << b.n;`
3. With a 4-byte int, what is `sizeof` of `class K { int a, b; static int c; void f(); };`?
4. A `Wallet` class has `Wallet add(int x) { m += x; return *this; }`, with `m` starting at 0. After `w.add(5).add(5);`, what is `w.m`?
5. "A Course has Students; students continue to exist if the course is cancelled." Which relationship and which C++ shape?
6. Why does `void print(const Box& b) { b.resize(2); }` fail to compile, if `resize` changes `w`?

**Answers:**

1. `int Box::area() const { return w * w; }` (return type first, `Box::`, and `const` repeated).
2. `72` (`p` changes `a` to 7; `b` was copied earlier and keeps 2).
3. `8` (two ints; the static member and the function are not stored in objects).
4. `5` (return by value: the second `add` changes a copy).
5. Aggregation: the Course holds pointers or references to Student objects created elsewhere.
6. `b` is a const reference, so it may call only const member functions, and `resize` is not const.

## 2.11 Quick Revision Box

- Class = blueprint (type); object = instance (memory).
- `class` default **private**, `struct` default **public** (the only difference in C++; a C struct holds data only).
- Each object has its own data; functions are shared.
- `this` = address of the current object; `*this` = the object. Use `this->x = x;` for name clashes.
- Return `*this` by **reference** (`Counter&`) for chaining; by value only the first call counts.
- `const` member functions cannot change members (except `mutable` ones); inside them `this` is `const T*`.
- Const objects, `const T&` and pointers to const can call only const member functions.
- `obj.member` vs `ptr->member` (`(*ptr).member`); `Class::function` defines outside; `::name` means global.
- `sizeof` counts non-static data plus padding; empty class = 1 byte; functions add nothing.
- Nouns → classes or attributes; verbs → methods; drop vague words. "is a" → inheritance; "has a" → composition or aggregation; "uses temporarily" → dependency. Prefer composition.

---

# 3. Constructors and Destructors

## 3.1 The Big Idea

A **constructor** runs **automatically** when an object is created and sets it up properly. A **destructor** runs **automatically** when the object dies and cleans up.

Think of an object as having a **life**: it is born, it is used, and it dies. C++ lets you attach code to the two ends of that life:

| Moment | What runs | Typical job |
| --- | --- | --- |
| Birth | Constructor | Give members starting values, allocate memory, open a file, lock a mutex |
| Life | Your member functions | Do the real work |
| Death | Destructor | Free memory, close the file, unlock the mutex |

The key word is **automatically**. You never have to remember to call them. The compiler inserts the calls for you at the right places, and the NSCT exam mostly tests whether you can say **when** those calls happen and **in what order**.

### Analogy: Moving in and moving out

When you move into a flat the landlord hands you keys and connects utilities (constructor). When you leave you return keys and settle bills (destructor).

### Why does it work like this?
Without constructors, every programmer would have to write `obj.init()` after creating an object, and someone would forget. Without destructors, every programmer would have to write `obj.cleanup()` on every exit path, including when an exception is thrown, and someone would forget that too. Tying setup and cleanup to the object's life removes both mistakes. This idea has a name: **RAII** (Resource Acquisition Is Initialisation): get the resource in the constructor, give it back in the destructor.

> **How to study this chapter:** for every code box, cover the output, write down by hand which constructor or destructor runs on each line, then check. That is exactly the skill the test measures.

## 3.2 Rules of Constructors

- Same **name as the class**, **no return type** (not even `void`).
- Can be **overloaded** (many constructors with different parameters).
- Called automatically; you cannot call it like a normal function.
- If you write **no** constructor, the compiler provides a **default constructor**. If you write **any** constructor, the compiler **no longer** provides the default one.

### Why no return type?
A constructor does not produce a value for you to use; its whole job is to prepare the object that is being created. So C++ does not allow a return type. `void Car(int s);` is **not** a constructor; in C++ it is a compile error.

### Worked example: the missing default constructor
```cpp
class Cell {
    int v;
public:
    Cell(int x) : v(x) {}     // the only constructor
};
Cell a(5);       // OK   -> Cell(int)
Cell b = 7;      // OK   -> 7 is converted through Cell(int)
Cell c{9};       // OK   -> Cell(int)
Cell d;          // ERROR: no default constructor any more
Cell grid[3];    // ERROR: each element needs a default constructor
Cell ok[3] = {1, 2, 3};   // OK: each element built with Cell(int)
```
Step by step: because we wrote `Cell(int)`, the compiler stops generating `Cell()`. Any line that needs to build a `Cell` **with no arguments** now fails. That includes an array without initialisers, because the compiler must default-construct every element. Fix: add `Cell() : v(0) {}`, or `Cell() = default;`, or give the parameter a default value: `Cell(int x = 0)`.

### Default arguments make a default constructor
```cpp
class Pixel {
public:
    int x, y;
    Pixel(int a = 0, int b = 0) : x(a), y(b) {}
};
Pixel p;         // (0, 0)
Pixel q(4);      // (4, 0)
Pixel r(2, 3);   // (2, 3)
```
But do not write **both** `Pixel()` and `Pixel(int a = 0)`: then `Pixel p;` matches two constructors and the call is **ambiguous** (compile error).

### Trap: the "most vexing parse"
```cpp
Lamp a;      // object, default constructor runs
Lamp b();    // NOT an object! declares a function b() that returns a Lamp
Lamp c{};    // object, default constructor runs (C++11 braces)
```
If you want a default-constructed object, write `Lamp a;` or `Lamp a{};`, never `Lamp a();`.

### One-argument constructors convert silently (`explicit`)
```cpp
class Stack {
public:
    int cap;
    Stack(int n) : cap(n) { cout << "S" << n << " "; }
};
void push(Stack s) { cout << s.cap; }
push(8);         // prints "S8 8": 8 is quietly turned into a Stack
```
A constructor that takes one argument also acts as a **conversion** from that type. Usually that is a surprise, so mark such constructors `explicit Stack(int n)`. Then `push(8);` and `Stack s = 8;` are compile errors, while `Stack s(8);` still works.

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
Trace it:

| Line | Constructor chosen | l | w | area() |
| --- | --- | --- | --- | --- |
| `Box a;` | `Box()` | 1 | 1 | 1 |
| `Box b(3, 4);` | `Box(int, int)` | 3 | 4 | 12 |
| `Box c = b;` | `Box(const Box&)` | 3 (from b) | 4 (from b) | 12 |

The compiler picks the constructor the same way it picks an overloaded function: by the **number and types of the arguments**.

### Why does the copy constructor take `const Box&`?
Passing an object **by value** makes a copy, and making a copy calls the copy constructor. If the copy constructor took `Box o` by value, calling it would need a copy first, which would call it again, forever. So C++ rejects `Box(Box o)`. The `const` lets you copy from const objects and temporaries too.

### Worked example: when is the copy constructor called?
```cpp
struct C {
    C() {}
    C(const C&) { cout << "copy "; }
};
void byRef(const C& x) {}
void byVal(C x) {}
int main() {
    C a;
    byRef(a);    // no copy: the reference is just another name for a
    byVal(a);    // copy:    the parameter x is built from a
    C b = a;     // copy:    b is a NEW object built from a
    C d;
    d = a;       // NOT a copy constructor: d already exists -> operator=
}
// prints: copy copy
```
**The test to apply:** is a **new** object being created from an existing one? Then it is the copy constructor, even if you see an `=` sign (`C b = a;`). If the object on the left **already exists**, it is the copy **assignment operator** (`d = a;`).

| Code | New object? | What runs |
| --- | --- | --- |
| `C b(a);` | yes | copy constructor |
| `C b = a;` | yes | copy constructor |
| `f(a);` with `void f(C x)` | yes (x) | copy constructor |
| `f(a);` with `void f(const C& x)` | no | nothing |
| `b = a;` (b exists) | no | copy assignment `operator=` |

**C++17 note:** `C m = make();` where `make()` does `return C();` builds the object **directly in m**. No copy constructor runs (guaranteed copy elision). Returning a named local variable may also skip the copy, but that is an optimisation the compiler is allowed, not required, to do.

### Worked example: delegating constructor order
```cpp
class Timer {
    int s;
public:
    Timer(int sec) : s(sec) { cout << "T" << s << " "; }
    Timer() : Timer(30) { cout << "default"; }
};
Timer t;     // prints: T30 default
```
1. `Timer t;` picks `Timer()`.
2. Its initializer list says `: Timer(30)`, so `Timer(int)` runs **completely** first: `s = 30`, prints `T30 `.
3. Only then does the body of `Timer()` run: prints `default`.

Delegating saves you from repeating the same setup code in several constructors.

## 3.4 Member Initializer List

`Box(int a, int b) : l(a), w(b) {}` initializes members **before** the body runs.

- **Required** for `const` members, **reference** members and members/base classes **without a default constructor**.
- Members are initialized in the order of **declaration in the class**, **not** the order in the list.

### Why does it matter?
By the time the constructor's `{` body starts, every member has **already been created**. Writing `l = a;` in the body is therefore an **assignment** to an existing member, not its initialisation. For most members that just costs a little time. For three kinds of members it is impossible:

| Member | Why the body is too late |
| --- | --- |
| `const int id;` | a const cannot be assigned after it is created |
| `int& total;` | a reference must be bound when it is created and can never be re-bound |
| a member (or base) with no default constructor | the compiler cannot create it before the body without arguments |

```cpp
class Ticket {
    const int no;
    int& counter;
public:
    Ticket(int n, int& c) : no(n), counter(c) { counter++; }
    int get() const { return no; }
};
int sold = 0;
Ticket a(101, sold), b(202, sold);
cout << a.get() + b.get() << " " << sold;   // 303 2
```
Each object gets **its own** const value (101 and 202). `const` only means "cannot change after construction", not "the same for all objects". `counter` is bound to `sold`, so both constructors increment the same variable.

### Worked example: declaration order wins
```cpp
class Rect {
    int w, h, area;                 // declaration order: w, h, area
public:
    Rect(int a, int b) : area(w * h), w(a), h(b) {}
};
Rect r(3, 4);   // area = 12
```
Although `area` is written first in the list, it is **declared last**, so the real order is: `w = 3`, then `h = 4`, then `area = 3 * 4 = 12`. Now swap the declaration to `int area, w, h;` and the same list computes `area` from `w` and `h` **before they have values**: garbage. The list order is ignored; only the declaration order counts. (Compilers warn about this with `-Wall`.)

### Trap: a parameter with the same name as a member
```cpp
class Temp {
    int deg;
public:
    Temp(int deg) { deg = deg; }      // BUG: parameter = parameter
};
class Temp2 {
    int deg;
public:
    Temp2(int deg) : deg(deg) {}      // OK: member(parameter)
};
```
In the body, the parameter **hides** the member, so `deg = deg;` copies the parameter onto itself and the member is never set. In the initializer list, the name **outside** the brackets is always a member, so `deg(deg)` works. Inside the body you can also write `this->deg = deg;`.

### Base classes in the initializer list
```cpp
struct Base {
    int v;
    Base(int x) : v(x) { cout << "B" << v; }
};
struct Der : Base {
    Der(int x) : Base(x * 2) { cout << "D"; }
};
Der d(3);     // prints: B6D
```
`Base` has no default constructor, so `Der` **must** pick one in its list. The base part is built first (`B6`), then the `Der` body (`D`).

## 3.5 Destructor

- Name is `~ClassName()`, **no parameters, no return type**, and **only one per class** (cannot be overloaded).
- Runs when an object goes out of scope, when `delete` is used, or at program end for globals.
- Use it to **release resources**: `delete`, close files, free handles.

### Why only one?
Overloading needs different parameter lists. A destructor has **no** parameters (nobody passes it anything; it is called automatically), so there is nothing to tell two destructors apart.

### When does each kind of object die?

| How the object was made | When its destructor runs |
| --- | --- |
| Local variable `T x;` | at the closing `}` of its block |
| Temporary `T();` or `f(T(1))` | at the end of the full statement (the `;`) |
| Parameter passed by value | when the function returns |
| `static` local inside a function | once, at program end (it is built on the first call only) |
| Global object | after `main` returns (it is built before `main` starts) |
| `new T` | only when you write `delete p;` |
| `new T[n]` | only when you write `delete[] p;` (one destructor per element) |
| Inside a `unique_ptr` | when the `unique_ptr` itself dies |

### Worked example: heap objects
```cpp
struct R {
    R()  { cout << "open "; }
    ~R() { cout << "close "; }
};
R* p = new R;      // open
cout << "use ";    // use
delete p;          // close   (destructor runs HERE, then memory is freed)
```
If you forget `delete p;`, the output is just `open use`. When `p` goes out of scope, only the **pointer** disappears; the object on the heap is never destroyed and its memory **leaks**. 10,000 leaked objects that each own a 1 KB buffer waste 10,000 x 1,024 = 10,240,000 bytes, about **10 MB**.

Arrays need `delete[]`: `S* arr = new S[3]; delete[] arr;` runs the destructor **three** times. Plain `delete arr;` on an array is undefined behaviour.

### Worked example: counting live objects
```cpp
class Conn {
public:
    static int live;
    Conn()  { live++; }
    ~Conn() { live--; }
};
int Conn::live = 0;
int main() {
    Conn a;
    { Conn b, c; cout << Conn::live << " "; }   // 3
    cout << Conn::live;                        // 1
}
```
| Point in program | Alive | live |
| --- | --- | --- |
| after `Conn a;` | a | 1 |
| inside the block | a, b, c | 3 |
| after the `}` | a | 1 |

### Smart pointers do the `delete` for you
```cpp
#include <memory>
{
    auto p = make_unique<Node>(1);
    auto q = make_unique<Node>(2);
}   // q dies, deletes Node 2; then p dies, deletes Node 1
```
A `unique_ptr` is a small object whose **destructor** calls `delete`. This is RAII again: you never write `delete`, so you cannot forget it.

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

### Why reverse order?
Something built later may **depend on** something built earlier (b may use a). If a were destroyed first, b's destructor could touch a dead object. Destroying in reverse order guarantees that whatever you depend on is still alive while you clean up. *Analogy: a stack of plates. The last plate you put on top is the first one you take off.*

### Worked example: nested blocks
```cpp
struct T {
    char n;
    T(char c) : n(c) { cout << "+" << n; }
    ~T() { cout << "-" << n; }
};
int main() {
    T x('x');
    { T y('y'); }      // y dies here, at its own closing brace
    T z('z');
}
// +x+y-y+z-z-x
```
| Step | Event | Alive afterwards |
| --- | --- | --- |
| 1 | `+x` | x |
| 2 | `+y` | x, y |
| 3 | inner `}`: `-y` | x |
| 4 | `+z` | x, z |
| 5 | end of main: `-z` then `-x` | (none) |

Reverse order applies to objects **alive at the same time** in the same scope. An inner block always finishes first.

### The full order for a class with a base and members
**Construction:** base class(es) (in the order written after the colon) → members (in declaration order) → the constructor body.
**Destruction:** the destructor body → members (reverse declaration order) → base class(es) (reverse order).

```cpp
struct Door     { Door()     { cout << "D"; } ~Door()     { cout << "d"; } };
struct Window   { Window()   { cout << "W"; } ~Window()   { cout << "w"; } };
struct Building { Building() { cout << "B"; } ~Building() { cout << "b"; } };
struct House : Building {
    Door door;
    Window win;
    House()  { cout << "H"; }
    ~House() { cout << "h"; }
};
int main() { House h; }
// BDWH hwdb
```
(The output has no space; it is split here only to show the two halves.) Build it like a real house: foundation (base) first, then the parts (members), then you move in (body). Demolish in exactly the opposite order.

### Virtual destructors
```cpp
struct Shape  { virtual ~Shape() { cout << "S"; } };
struct Circle : Shape { ~Circle() { cout << "C"; } };
Shape* p = new Circle;
delete p;      // CS
```
When you delete a derived object through a **base pointer**, the base destructor must be `virtual`. Then `~Circle` runs first and `~Shape` after it. Without `virtual`, only `~Shape` runs and anything `Circle` owns can leak (formally undefined behaviour). Rule: **a class meant to be used as a base through pointers needs a virtual destructor.**

### Virtual calls inside a constructor (C++)
While the base part is being built, the object is **only** a base object. So a virtual function called from the base constructor runs the **base** version, never the derived override (whose members are not built yet). Java behaves differently; see 3.9.

### When a constructor throws
```cpp
struct Part { Part() { cout << "p"; } ~Part() { cout << "~p"; } };
struct Gadget {
    Part a;
    Gadget()  { cout << "g"; throw 1; }
    ~Gadget() { cout << "~g"; }
};
try { Gadget x; } catch (int) { cout << "!"; }
// pg~p!
```
The member `a` was fully built, so it is destroyed (`~p`). But `Gadget` itself never finished construction, so `~Gadget` does **not** run. A destructor runs only for objects whose constructor **completed**. This is why constructors that may fail should keep each resource in its own RAII member.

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

### Worked example: watch the pointer
```cpp
class Box {
public:
    int* v;
    Box(int x) { v = new int(x); }
    // no copy constructor written: the compiler's shallow one is used
};
Box a(5);
Box b = a;     // b.v = a.v  (same address copied)
*b.v = 9;
cout << *a.v;  // 9  -- a changed too!
```
| After line | a.v | b.v | value at that address |
| --- | --- | --- | --- |
| `Box a(5);` | 0x100 | (none) | 5 |
| `Box b = a;` | 0x100 | 0x100 | 5 |
| `*b.v = 9;` | 0x100 | 0x100 | 9 |

Add a deep copy constructor, `Box(const Box& o) { v = new int(*o.v); }`, and b gets its own address (say 0x200). Then `*b.v = 9` leaves `*a.v` at 5.

*Analogy: a shallow copy is giving a friend a copy of your house key; you share one house. A deep copy is building your friend an identical house with its own key.*

If `Box` also had `~Box() { delete v; }`, the shallow version would delete 0x100 **twice** at the end of main: a double free, which can crash the program.

### Rule of Three (Rule of Five in C++11)

If a class needs a **custom destructor**, it almost always also needs a **custom copy constructor** and a **custom copy assignment operator**. (Rule of Five adds the move constructor and move assignment.)

Why all three? They are three ways the same pointer can be shared or lost:

| Function | Runs on | Danger if left to the compiler |
| --- | --- | --- |
| Destructor | object dies | memory never freed (leak) |
| Copy constructor | `Buffer b = a;` | pointer shared, later double free |
| Copy assignment | `b = a;` (b exists) | pointer shared and b's old array leaked |

### Self-assignment trap in `operator=`
```cpp
Buffer& operator=(const Buffer& o) {
    if (this == &o) return *this;      // guard: b = b; must do nothing
    delete[] d;
    n = o.n;
    d = new int[n];
    for (int i = 0; i < n; i++) d[i] = o.d[i];
    return *this;
}
```
Without the guard, `b = b;` deletes b's data first and then copies from b's new, uninitialised array: b ends up with garbage.

### Move constructor (Rule of Five)
```cpp
Buffer(Buffer&& o) noexcept : n(o.n), d(o.d) {   // steal, do not copy
    o.d = nullptr;                               // leave o safe to destroy
    o.n = 0;
}
Buffer b = std::move(a);   // a.d is now nullptr, b owns the array
```
A move takes over the pointer instead of copying the whole array, which is much faster for big buffers. Setting `o.d = nullptr` matters: `delete[] nullptr` does nothing, so there is no double free.

### Rule of Zero (the modern advice)
Best of all, **do not hold raw owning pointers**. Store data in `vector`, `string` or `unique_ptr`. They already copy, move and clean up correctly, so the compiler-made functions are right and you write none of the five.

### Cost of copying
A class that deep-copies a 1 MB buffer pays that cost **on every copy**. Calling `void show(Image img)` 500 times copies about 500 MB. Pass large objects as `const Image&` and nothing is copied.

## 3.8 `= default` and `= delete`

```cpp
class P {
public:
    P() = default;                    // ask the compiler to generate it
    P(const P&) = delete;             // forbid copying
};
```
- `= default` is useful after you wrote another constructor: it brings the compiler's default constructor back, without you writing an empty body.
- `= delete` turns any use of that function into a **compile error**. `P b = a;` no longer compiles. Classes that own something that must not be duplicated (a file handle, a socket, a lock, `unique_ptr`) delete their copy operations.
- A non-copyable object can still be passed **by reference** (`void send(Socket& s)`), but not **by value** (`void send(Socket s)` needs a copy).

## 3.9 How Other Languages Differ

NSCT questions may show Java or Python. The ideas are the same; these differences change answers.

| Point | C++ | Java | Python |
| --- | --- | --- | --- |
| Constructor name | class name | class name | `__init__(self, ...)` |
| Method with class name and a return type | compile error | legal: it is just a method, not a constructor | n/a |
| Overloading constructors | yes | yes | no: a second `__init__` replaces the first; use default arguments |
| Calling another constructor | `Box() : Box(1, 1) {}` | `this(1, 1);` as the first statement | call a helper or use defaults |
| Parent constructor | runs automatically (default one, or the one you name) | `super(...)` runs automatically first | runs **only** if you call `super().__init__()` |
| Fields not set by the constructor | indeterminate (garbage) for `int` | defaults: `0`, `null`, `false` | the attribute does not exist (`AttributeError`) |
| Virtual call in base constructor | base version runs | **overriding** version runs, before derived fields are set | overriding version runs |
| Destructor | `~T()`, runs at a known point | none; the garbage collector frees memory; use `try`-with-resources and `close()` | `__del__`, in CPython runs when the last reference goes |

**Java example (labelled Java):**
```java
class Pen {
    int ink = 5;
    void Pen() { ink = 100; }    // a METHOD named Pen, not a constructor
}
System.out.println(new Pen().ink);   // 5
```

**Java example: constructor chaining**
```java
class A { A() { System.out.print("A"); } }
class B extends A {
    B() { this(1); System.out.print("B"); }
    B(int x) { System.out.print("b" + x); }
}
new B();     // Ab1B
```
`B()` hands over to `B(int)`. `B(int)` begins with an implicit `super()`, so `A` prints first, then `b1`, then the rest of `B()` prints `B`.

**Python example (labelled Python):**
```python
class R:
    def __init__(self, n):
        self.n = n
    def __del__(self):
        print("close", self.n)

a = R(1)
b = a          # two names, one object
del a          # removes the NAME a; the object lives on through b
b = None       # last reference gone: CPython prints "close 1" now
```

## 3.10 Common Mistakes to Avoid

1. **Writing a return type on a constructor:** `void Box()` is not a constructor (compile error in C++, a plain method in Java).
2. **Expecting a default constructor after writing another one:** once `Cell(int)` exists, `Cell c;` and `Cell arr[3];` fail.
3. **`Lamp b();`** declares a function; it creates no object.
4. **Assigning `const` or reference members in the body:** they must go in the initializer list.
5. **Trusting the initializer list order:** members are built in **declaration** order.
6. **`x = x;` with a parameter that hides a member:** the member is never set. Use `: x(x)` or `this->x = x`.
7. **Thinking `C b = a;` is assignment:** it creates `b`, so it is the copy constructor.
8. **Forgetting `delete` (or using `delete` for `new[]`):** leaks, or undefined behaviour.
9. **Shallow copying a class that owns a pointer:** shared data and double free. Follow the Rule of Three/Five, or better the Rule of Zero.
10. **Non-virtual destructor in a base class used through pointers:** the derived destructor is skipped.
11. **Letting an exception escape a destructor:** destructors are `noexcept` by default since C++11, so the program calls `std::terminate`.
12. **Python: forgetting `super().__init__()`** in a child class, so the parent's attributes never exist.

## 3.11 Check Yourself (answers below)

1. A class has only the constructor `Point(int x, int y)`. Does `Point p;` compile? Why?
2. What does this print?
   ```cpp
   struct T { T() { cout << "["; } ~T() { cout << "]"; } };
   int main() { T(); cout << "a"; T t; cout << "b"; }
   ```
3. Class `Car` has members `Wheel w; Engine e;` (in that order) and derives from `Vehicle`. Write the order of constructor and destructor calls for `Car c;`.
4. In `class Q { int a, b; public: Q() : b(5), a(b) {} };`, what are `a` and `b` after construction?
5. How many times is the copy constructor called: `Item a; Item b(a); Item c = b; c = a;`?
6. A class has a raw `int*` member, a destructor that deletes it, and nothing else. Name the two functions it is missing and what goes wrong without them.

**Answers:**

1. No. Writing `Point(int, int)` removes the compiler's default constructor, so there is nothing to call with no arguments.
2. `[]a[b]`. The temporary `T()` dies at the end of its own statement; `t` dies at the end of main, after `b`.
3. Vehicle constructor, Wheel, Engine, Car body; then Car destructor body, Engine, Wheel, Vehicle.
4. `b` is 5, but `a` is garbage: `a` is declared first, so it is initialised from `b` before `b` has a value.
5. Twice (`b(a)` and `c = b`). `c = a;` is copy assignment, because `c` already exists.
6. A copy constructor and a copy assignment operator (Rule of Three). Without them copies share one pointer, so both destructors delete the same memory (double free), and assignment also leaks the old memory.

## 3.12 Quick Revision Box

- Constructor: class name, no return type, overloadable; destructor: `~Name()`, one only.
- Writing any constructor removes the compiler's default constructor.
- Use the **initializer list** for `const`, reference and no-default-constructor members; order follows declaration.
- Construction order: base → members → derived body. Destruction: exact reverse.
- Pointer members need a **deep copy** (copy constructor + assignment + destructor).
- New object from an old one = copy constructor (even with `=`); existing object on the left = copy assignment.
- Locals die at their `}` in reverse order; temporaries at the `;`; globals and statics after `main`; `new` objects only at `delete`.
- `Lamp b();` declares a function. Mark one-argument constructors `explicit` to stop silent conversions.
- Base classes used through pointers need a `virtual` destructor. A constructor that throws gets no destructor call, but its finished members are destroyed.
- Prefer the **Rule of Zero**: let `vector`, `string` and `unique_ptr` own resources. Use `= delete` to forbid copying.
- Java: no destructors, `this(...)`/`super(...)` first, unset fields default to 0/null/false. Python: `__init__`, no overloading, call `super().__init__()` yourself.

---

# 4. Encapsulation and Access Modifiers

## 4.1 The Big Idea

**Encapsulation** = **wrapping data and the functions that use it into one unit (the class)** and **controlling who can touch the data**. Data is hidden; you interact through a public interface.

So encapsulation has two parts:
1. **Bundling:** the data (for example `balance`) and the functions that work on it (`deposit`, `withdraw`) live together in one class.
2. **Protection:** the data is marked `private`, so code outside the class cannot change it directly. It has to ask the class, through public functions, and the class decides whether to say yes.

### Analogy: A medicine capsule / ATM

You cannot reach into the ATM's cash box. You use the screen and buttons (public interface), and the machine checks every request (validation) before acting.

A medicine capsule works the same way: the powder inside is wrapped in a shell. You do not handle the powder; you take the capsule, and it releases the medicine the right way.

### Why does it work like this?
Imagine a bank program where `balance` is a public variable. Any line of code anywhere, written by anyone on the team, can write `acc.balance = -999;`. When a balance goes wrong, you would have to search the whole program to find who changed it.

If `balance` is private, only the class's own functions can change it. That gives you three wins:
- **Safety:** every change goes through a check, so bad values never get in.
- **Easy debugging:** if the balance is wrong, the bug must be inside the class, in one of a few functions.
- **Freedom to change:** you can change how the data is stored (for example rupees as `double` to paisa as `long long`) without breaking any code that uses the class, as long as the public functions behave the same.

> **How to study this chapter:** for every code box, decide first which lines compile and which do not, then work out the output on paper. NSCT questions on this topic are mostly "does it compile?" and "what is printed?".

## 4.2 Access Modifiers

| Modifier | Same class | Derived class | Outside code |
| --- | :-: | :-: | :-: |
| `public` | ✔ | ✔ | ✔ |
| `protected` | ✔ | ✔ | ✘ |
| `private` | ✔ | ✘ | ✘ |

Default: `class` → private, `struct` → public. Access is checked at **compile time**, per **class** (not per object): one object can read another object's private data **of the same class**.

### Reading the table in plain words
- `private`: "only my own family of functions" (members of this class, and friends).
- `protected`: "me and my children" (this class and classes derived from it).
- `public`: "anyone".

### Analogy: rooms in a house
- **Public** = the front garden: anyone walking past can see it.
- **Protected** = the family lounge: you and your children can go in, visitors cannot.
- **Private** = your locked desk drawer: only you have the key. Even your children cannot open it, although the drawer is in the house they will inherit.

### Rules you must know
1. An access label applies to every member after it, until the next label. A class may have several `public:` and `private:` sections in any order.
2. The only difference between `struct` and `class` in C++ is the default access (for members and for base classes). A C++ struct can have constructors, member functions, private members and inheritance.
3. Access is a **compile-time** check. A violation is a compile error; there is no run-time check and no run-time cost.
4. Access is **per class, not per object**. A member function may read the private data of *any* object of its own class.

### Worked example 1: which lines compile?
```cpp
struct P { int x = 4; };      // struct: public by default
class  Q { int x = 4; };      // class: private by default

class Mix {
public:
    int a = 1;
private:
    int b = 2;
public:
    int c = 3;                 // public again
};

int main() {
    P p;  Q q;  Mix m;
    cout << p.x;               // OK: prints 4
    // cout << q.x;            // ERROR: x is private in Q
    cout << m.a + m.c;         // OK: prints 4 (1 + 3)
    // cout << m.b;            // ERROR: b is private
}
```
Step by step:
1. `p.x`: `P` is a struct, so `x` is public. Allowed.
2. `q.x`: `Q` is a class with no label, so `x` is private. `main` is outside code. Compile error.
3. `m.a` and `m.c`: both sit after a `public:` label. Allowed, 1 + 3 = 4.
4. `m.b`: sits after `private:`. Compile error.

### Worked example 2: access is per class, not per object
```cpp
class Point {
    int x;
public:
    Point(int v) : x(v) {}
    int distTo(const Point& o) const { return o.x - x; }
};

int main() {
    Point a(3), b(10);
    cout << b.distTo(a);       // -7
}
```
| Name in `distTo` | Refers to | Value |
|------|------|------|
| `x` (really `this->x`) | `b.x` | 10 |
| `o.x` | `a.x` | 3 |
| `o.x - x` | 3 - 10 | **-7** |

`o.x` is private, but `distTo` is a member of `Point`, and `o` is a `Point`, so reading it is allowed. Private means "this class only", not "this object only".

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

### Trace of the Account example
| Step | Call | Check | balance after |
|------|------|------|------|
| 1 | `Account a(500)` | 500 > 0, so keep 500 | 500 |
| 2 | `deposit(200)` | 200 > 0, so add | 700 |
| 3 | `withdraw(1000)` | 1000 <= 700? No, so return `false` | 700 |
| 4 | `getBalance()` | just reads | 700 |

`cout` prints the `bool` `false` as `0`, then the balance `700`.

### What is an invariant?
A **class invariant** is a rule about the object's data that is always true, for example "balance is never negative" or "lo <= hi". The constructor sets the rule up, and **every** public function must keep it. Encapsulation is what makes this possible: if only the class's own functions can change the data, you only need to check those functions.

### A getter/setter pair with no check is not real protection
```cpp
class Person {
    int age;
public:
    int  getAge() const  { return age; }
    void setAge(int a)   { age = a; }        // stores anything, even -5
};
```
`age` is private, but `setAge(-5)` puts a bad value in as easily as a public field would. Encapsulation only helps when the public functions **enforce a rule**:
```cpp
void setAge(int a) { if (a >= 0 && a <= 150) age = a; }
```
Do not add a getter and setter for every field automatically. Give outside code only what it really needs, and prefer functions that do a job (`deposit`, `withdraw`) over raw setters (`setBalance`).

### Worked example 3: one unchecked setter breaks the invariant
```cpp
class Range {                 // promise: lo <= hi
    int lo, hi;
public:
    Range(int a, int b) : lo(a < b ? a : b), hi(a < b ? b : a) {}
    void setLo(int x) { if (x <= hi) lo = x; }   // checked
    void setHi(int x) { hi = x; }                // NOT checked
    int width() const { return hi - lo; }
};

int main() {
    Range r(8, 3);
    r.setLo(5);
    r.setHi(4);
    cout << r.width();        // -1
}
```
| Step | lo | hi | Note |
|------|----|----|------|
| `Range r(8, 3)` | 3 | 8 | constructor puts the smaller value in lo |
| `setLo(5)` | 5 | 8 | 5 <= 8, accepted |
| `setHi(4)` | 5 | 4 | no check, accepted: the rule lo <= hi is now broken |
| `width()` | | | 4 - 5 = **-1** |

Fix: `void setHi(int x) { if (x >= lo) hi = x; }`.

### Getters should be `const`
`getBalance() const` promises not to change the object. Without `const`, the getter cannot be called on a `const` object or through a `const` reference:
```cpp
class Counter {
    int n = 0;
public:
    void inc() { n++; }
    int get() { return n; }            // forgot const
};
void show(const Counter& c) { cout << c.get(); }   // ERROR: get() is not const
```
Fix: `int get() const { return n; }`.

If a `const` function must update some internal bookkeeping (a view counter, a cache), mark that member `mutable`:
```cpp
class Page {
    string text = "hi";
    mutable int views = 0;
public:
    const string& read() const { views++; return text; }   // allowed: views is mutable
    int count() const { return views; }
};
// const Page p; p.read(); p.read(); p.read(); cout << p.count();   prints 3
```

### Do not hand out the keys: returning references and pointers
`private` protects a **name**. If a public function returns a non-const reference or pointer to private data, outside code can change the data without ever naming it.
```cpp
class Wallet {
    int cash = 100;
public:
    int& money()      { return cash; }      // hands out a writable reference
    int  peek() const { return cash; }
};

int main() {
    Wallet w;
    w.money() -= 150;          // changes cash itself
    cout << w.peek();          // -50
}
```
Safer choices:
| Return type | Can the caller change the member? |
|------|------|
| `int` (by value) | No. The caller gets a copy. `t.level() = 0;` does not even compile. |
| `const string&` | No. The caller can read it or copy it, not write through it. |
| `int&` or `int*` | **Yes.** Encapsulation is broken. |

```cpp
class Book {
    string title = "OOP";
public:
    const string& getTitle() const { return title; }
};
// string t = b.getTitle();  t += " Basics";
// b.getTitle() is still "OOP"; t is "OOP Basics" (t is a separate copy)
```

## 4.4 `friend`

A `friend` function or class can access **private** members even though it is not a member. Friendship is **not inherited**, **not mutual**, and **not transitive**. It weakens encapsulation, so use it sparingly (for example, `operator<<`).

```cpp
class Box {
    int w = 5;
    friend void show(const Box& b);
};
void show(const Box& b) { cout << b.w; }     // allowed
```

### Facts about friend declarations
- A friend gets **full** access, the same as a member function: public, protected and private.
- A friend is **not a member**: it has no `this` pointer, so it must be given an object to work on.
- The `friend` line can be placed in any section (`private`, `protected` or `public`); it means the same thing.
- A class can befriend a free function, a **whole class** (`friend class Guard;`) or **one member function** of another class (`friend int Mechanic::check(const Engine&);`). In the last case, the other member functions of `Mechanic` get no access.
- One function can be a friend of two classes, which is handy when it needs the private data of both.

### Analogy: a house key
You give your neighbour (a friend) a key to your house.
- **Not inherited:** your neighbour's children do not get a key.
- **Not mutual:** giving your neighbour a key does not give *you* a key to their house.
- **Not transitive:** your neighbour cannot pass your key on to *their* friend.

### Worked example 4: the three "nots" in code
```cpp
class B;
class A {
    int a = 1;
    friend class B;          // A trusts B
public:
    int peek(const B& b);
};
class B {
    int b = 2;
public:
    int peek(const A& x) { return x.a; }   // OK: A named B as a friend
};
int A::peek(const B& y) { return y.b; }    // ERROR: B never named A (not mutual)
```
```cpp
class Vault {
    int gold = 50;
    friend class Guard;
};
class Guard {
public:
    int count(const Vault& v) { return v.gold; }    // OK: Guard is a friend
};
class Trainee : public Guard {
public:
    int sneak(const Vault& v) { return v.gold; }    // ERROR: friendship is not inherited
};
```
If `A` names `B` as a friend and `B` names `C` as a friend, `C` still has **no** access to `A`: only `A` can decide who its friends are.

Careful: "not inherited" is about the friend's subclasses and about the befriending class's subclasses' **own** members. A friend of `Base` can still read the `Base` part of a `Derived` object passed as `const Base&`:
```cpp
class Base {
    int k = 3;
    friend int peek(const Base& b);
};
int peek(const Base& b) { return b.k; }
class Derived : public Base { int extra = 9; };
// Derived d; cout << peek(d);   prints 3 (peek reads Base's k; it could not read extra)
```

### Why is `operator<<` usually a friend?
In `cout << obj`, the left operand is `cout`, an `ostream`. A member operator's left operand must be an object of its own class, so `operator<<` cannot be a member of your class. But it needs your private data to print it. Solution: make it a friend.
```cpp
class Frac {
    int n, d;
public:
    Frac(int a, int b) : n(a), d(b) {}
    friend ostream& operator<<(ostream& os, const Frac& f) {
        return os << f.n << "/" << f.d;      // returns os so that << can be chained
    }
};
// cout << Frac(3, 4) << " " << Frac(1, 2);   prints 3/4 1/2
```

### Nested classes (C++11 and later)
A class defined inside another class is a member of it, so it has member-level access to the outer class's private members. The reverse is **not** true: the outer class gets no special access to the nested class's private members.
```cpp
class Outer {
    int secret = 42;
public:
    class Inner {
    public:
        int read(const Outer& o) { return o.secret; }   // OK since C++11
    };
};
```

## 4.5 Access in Inheritance

| Base member | `public` inheritance | `protected` inheritance | `private` inheritance |
| --- | :-: | :-: | :-: |
| public | public | protected | private |
| protected | protected | protected | private |
| private | not accessible | not accessible | not accessible |

Private base members are **inherited** (they exist in the object) but **not accessible** by name in the derived class.

### How to use the table
The inheritance mode is a **ceiling**: every inherited member gets the stricter of "its own access" and "the inheritance mode". Two separate questions are always worth asking:
1. **Can the derived class's own functions use it?** Yes for base public and protected members, in every mode. Never for base private members.
2. **Can outside code (or a further derived class) use it?** That depends on what the member *became* in the derived class, as the table shows.

Default inheritance mode: `class D : B` means **private** inheritance; `struct D : B` means **public** inheritance.

### Worked example 5: one base, three modes
`B` has 2 public, 3 protected and 4 private members.

| Derived as | Usable inside D | Usable by `main` through a `D` object |
|------|:-:|:-:|
| `class D : public B` | 2 + 3 = 5 | 2 (the public ones) |
| `class D : protected B` | 5 | 0 (public became protected) |
| `class D : private B` | 5 | 0 (everything became private) |

Now go one level further with `class E : public D`:
- If `D : private B`, all of B's usable members are **private in D**, so E can use **none** of them.
- If `D : public B` and `class E : private D`, E's own functions can still use all 5; private inheritance only hides them from E's users.

```cpp
class A { public: int x = 1; protected: int y = 2; };
class B : private A {
public:
    int f() { return x + y; }   // OK: B itself may use A's public and protected members
};
class C : public B {
public:
    int g() { return x; }       // ERROR: x is private in B
};
```

### Worked example 6: private members are inherited (they take up space)
```cpp
class Base { int secret = 1; };
class Derived : public Base { int extra = 2; };
// With 4-byte int: sizeof(Derived) is 8
```
Every `Derived` object contains a `Base` part with `secret` plus its own `extra`. `Derived` cannot name `secret`, but it can reach it through `Base`'s public functions:
```cpp
class Base {
    int hidden = 5;
public:
    int show() const { return hidden; }
};
class Derived : public Base {
public:
    int twice() const { return show() * 2; }   // 10: show() reads hidden for us
};
```

### Analogy: inheriting a locked safe
You inherit your grandfather's house, including a locked safe. The safe is in *your* house (private members are inherited), but you do not have the combination (you cannot name them). If grandfather left a public "ask the bank" service (a public function), you can still use the contents through it.

### Worked example 7: the protected trap
```cpp
class Base { protected: int v = 1; };
class Derived : public Base {
public:
    int own()             { return v; }     // OK: my own object
    int other(Derived& d) { return d.v; }   // OK: another Derived
    int base(Base& b)     { return b.v; }   // ERROR
};
```
Why is the last line an error? `b` might really be some *other* subclass of `Base` (say `Rival`). `Derived` has no right to touch a `Rival` object's protected data. So a derived class may use protected members only through objects of its own type.

### Changing access with a using-declaration
Inside a derived class you can bring a base member back to a chosen access level:
```cpp
class Base {
public:
    int id() const   { return 11; }
    int code() const { return 22; }
};
class Wrap : private Base {
public:
    using Base::id;        // id() is public again in Wrap; code() stays private
};
// Wrap w; cout << w.id();   prints 11.  w.code() would not compile.
```

### Two traps on access and calls
1. **Access is checked on the static type.** A virtual function may be overridden as `private`; a call through a base reference still compiles and still dispatches to the override.
```cpp
class Shape { public: virtual int sides() const { return 0; } };
class Tri : public Shape { int sides() const override { return 3; } };  // private in Tri
// Tri t; Shape& s = t; cout << s.sides();   prints 3
// cout << t.sides();                        ERROR: private in Tri
```
2. **Overloads are chosen first, access is checked second.** A private overload is not ignored:
```cpp
class Printer {
    void put(double d) { cout << "double"; }
public:
    void put(int i)    { cout << "int"; }
};
// p.put(2.5);   ERROR: put(double) is the best match, and it is private
```

## 4.6 Encapsulation vs Abstraction

- **Encapsulation** = **how** you hide data (private members, public methods).
- **Abstraction** = **what** you show (a simple interface hiding complex work).

### Worked scenario: a Car class
`Car` has a public `start()`. Inside, `start()` checks the battery, primes the fuel pump and turns the starter. `fuelLevel` is a private field.

| Feature | Which idea? | Why |
|------|------|------|
| One simple `start()` call hides many steps | Abstraction | It decides **what** the user sees |
| `fuelLevel` is private, changed only by Car's methods | Encapsulation | It controls **how** the data is protected |

The two ideas work together. Neither needs inheritance, abstract classes or getters to exist.

## 4.7 Other Languages: Java and Python

The idea is the same everywhere, but the rules differ. NSCT questions often hinge on these differences.

### Java (labelled: Java, not C++)
| Modifier | Same class | Same package | Subclass (other package) | Everywhere |
|------|:-:|:-:|:-:|:-:|
| `private` | ✔ | ✘ | ✘ | ✘ |
| *(no modifier)* package-private | ✔ | ✔ | ✘ | ✘ |
| `protected` | ✔ | ✔ | ✔ | ✘ |
| `public` | ✔ | ✔ | ✔ | ✔ |

Key differences from C++:
- Java's `protected` also includes **every class in the same package**, subclass or not. (In C++, a non-friend, non-derived class can never use a protected member.)
- No modifier means **package-private**, Java's nearest thing to `friend`. Java has no `friend` keyword.
- `private` covers the whole **top-level class**: an outer class and its nested classes can read each other's private members.
- An override may **not** have weaker access: overriding a `public` method with a package-private one is a compile error. (C++ allows a private override.)
- Like C++, access is per class: a `Money` method may read another `Money` object's private field.

### Python (labelled: Python, not C++)
Python has no compiler-enforced access control.
- `self._rate` (one underscore) is a **convention**: "internal, please do not use from outside". Nothing stops access.
- `self.__rate` (two underscores) triggers **name mangling**: inside class `Acc` it becomes `self._Acc__rate`. This avoids name clashes in subclasses; it is not real security.
- `@property` gives getter and setter syntax that looks like a plain attribute, so validation can be added later without changing callers.

```python
class Acc:
    def __init__(self):
        self.__bal = 100          # stored as _Acc__bal
    def bal(self):
        return self.__bal

a = Acc()
a.__bal = 0                       # outside the class: no mangling, a NEW attribute
print(a.bal(), a.__bal)           # 100 0
```
Two more Python traps:
- In a subclass `Child`, `self.__x` mangles to `self._Child__x`, so it cannot see the parent's `self.__x` (`_Base__x`): AttributeError.
- A read-only property that returns a list still lets callers change the list in place (`t.names.append("Omar")`). Return a copy or a tuple to prevent it.

## 4.8 Common Mistakes to Avoid
1. **Thinking private means "this object only".** It means "this class only": a member function can read another object's private data of the same class.
2. **Forgetting the defaults:** `class` members and bases are private by default; `struct` members and bases are public. `class D : B` is private inheritance.
3. **Thinking private members are not inherited.** They are inherited (they take memory, `sizeof` counts them), just not accessible by name.
4. **Adding an unchecked setter and calling it encapsulation.** Without a check, a setter is a public field in disguise.
5. **Returning `int&` or `T*` to private data.** Callers can then change it directly. Return by value or by `const&`.
6. **Writing getters without `const`.** They then cannot be called on const objects or through const references.
7. **Believing friendship spreads.** It is not inherited, not mutual and not transitive.
8. **Expecting a private overload to be skipped.** C++ picks the best overload first, then checks access.
9. **Mixing up C++ and Java protected.** Java's protected includes the whole package; C++'s does not.
10. **Treating Python's `_x` or `__x` as security.** They are a convention and name mangling, not access control.
11. **Mixing up encapsulation and abstraction.** Encapsulation is how data is hidden; abstraction is what interface is shown.

## 4.9 Check Yourself (answers below)
1. A `Derived` class inherits from `Base` with `private` inheritance. Can `Derived`'s own member functions use `Base`'s public members?
2. What does this print? `class T { int v = 7; public: int add(const T& o) const { return v + o.v; } };` then `T a; cout << a.add(T());`
3. `A` declares `friend class B;`. Can `A`'s member functions read `B`'s private members?
4. Why does `void show(const Counter& c) { cout << c.get(); }` fail when `get()` is declared as `int get() { return n; }`?
5. In Java, can a class in the same package that is not a subclass read a `protected` field?
6. With 4-byte `int`, what is `sizeof(D)` for `class B { int a; }; class D : public B { int b; int c; };`?

**Answers:**

1. Yes. Private inheritance only makes those members private in `Derived`, hidden from code outside `Derived`. `Derived` itself can use base public and protected members.
2. `14`. Access is per class, so `add` may read `o.v`: 7 + 7 = 14.
3. No. Friendship is not mutual; `B` would have to declare `friend class A;`.
4. `c` is a const reference, and only `const` member functions can be called on it. Fix: `int get() const`.
5. Yes. In Java, protected includes every class in the same package. (In C++, it would not compile.)
6. `12`. The private `a` is inherited (4 bytes) plus `b` and `c` (8 bytes).

## 4.10 Quick Revision Box

- `private` (class only) < `protected` (class + derived) < `public` (everyone).
- Make data **private**, expose behaviour through **public** methods with validation.
- `friend` breaks the wall: not inherited, not mutual, not transitive.
- Private members of a base class are never directly accessible in the derived class.
- Access control works at **compile time** and per class.
- Defaults: `class` is private (members and inheritance), `struct` is public. That is the only struct/class difference.
- Private base members are inherited (they use memory) but cannot be named; reach them through base public functions.
- An unchecked setter or a returned `int&`/`T*` to private data breaks encapsulation. Getters should be `const` and return by value or `const&`.
- Protected members are usable in a derived class only through objects of that derived type, not through a plain base object.
- Overloads are chosen before access is checked; access uses the static type, so a private virtual override still runs through a base reference.
- Java: protected includes the package; no modifier = package-private; no `friend`; overrides cannot reduce access.
- Python: `_x` is a convention, `__x` is name mangling, `@property` adds validation.

---

# 5. Static Members

## 5.1 The Big Idea

A **static member** belongs to the **class itself**, not to any single object. There is **one shared copy** no matter how many objects exist.

A normal (non-static) data member is stored **inside each object**. If you make 40 `Student` objects, you get 40 separate `rollNo` variables. A static data member is stored **once, outside all objects**. Whether you make 0, 40 or 4,000 objects, there is still exactly one copy, and every object reads and writes that same copy.

### Analogy: School notice board

Every student has their own bag (normal member), but the whole school shares **one** notice board (static member).

If one student pins a notice, every other student sees it at once. If the school has no students on a holiday, the notice board is still on the wall. That is exactly how a static member behaves: shared by everyone, and it exists even when there are no objects.

### Why does it work like this?
Some information is about **one object** (this student's name, this account's balance). Other information is about **the class as a whole** (how many students exist, today's tax rate, the next free ID number). If class-wide information were stored in every object, you would waste memory and, worse, the copies could disagree. One shared copy solves both problems.

> **How to study this chapter:** for every code box, cover the output, trace it on paper (write down the value of the static variable after each line), then check. NSCT questions on this topic are almost always "what does this print?" or "why does this not compile?".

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

### Why must it be defined outside the class?
A class body is only a **description** (a blueprint). Normal members get their memory when an object is created, so the blueprint never has to allocate anything. A static member has no object to live in, so somebody must allocate it **exactly once** for the whole program. The line `int Counter::count = 0;` does that. It goes in **one** `.cpp` file, at file scope (outside every function).

Rules for the definition line:

| Rule | Right | Wrong |
| --- | --- | --- |
| Do not repeat `static` | `int Counter::count = 0;` | `static int Counter::count = 0;` (compile error) |
| Use the class name and `::` | `int Counter::count = 0;` | `int count = 0;` (this is a different, global variable) |
| Write it once in the program | in `counter.cpp` | in `counter.h` included by two files (linker error: multiple definition) |
| Private members are defined the same way | `int Vault::code = 4721;` is fine even if `code` is private | — |

If you **forget** the definition and then use the member, the program compiles but the **linker** fails with "undefined reference to `Counter::count`".

If you write the definition **without a value**, as `int Counter::count;`, the member is **zero-initialised** (0, 0.0, `false`, `nullptr`). All variables with static storage start at zero; only normal local variables start with garbage.

### The C++17 shortcut: `inline`
```cpp
class Hit {
public:
    static inline int n = 5;   // declaration AND definition (C++17)
    Hit() { n += 2; }
};
// no outside line needed
```
`Hit a, b;` makes `n` = 5 + 2 + 2 = 9. `inline` also lets the line sit in a header that many files include, because the linker merges inline definitions into one.

**Constants** are the other exception: `static const int N = 5;` (or `static constexpr int MAX = 100;`) may be given its value inside the class, and it can even be used as an array size.

### Why is it not counted in sizeof?
`sizeof(object)` measures what is stored **inside one object**. The static member lives outside every object, so it adds nothing.

```cpp
struct Point {
    int x, y;              // 4 + 4 bytes inside each object
    static int table[100]; // 400 bytes, stored ONCE, outside the objects
};
cout << sizeof(Point);     // 8 (with 4-byte int)
```

A class with **only** static members still has `sizeof` equal to **1**, because C++ never allows an object of size 0 (two different objects must have different addresses).

### Worked example: tracing a counter
```cpp
class Pen {
public:
    static int made;
    Pen() { made++; }
};
int Pen::made = 0;
int main() {
    Pen box[5];      // constructor runs 5 times
    Pen extra;       // once more
    cout << Pen::made;   // 6
}
```
| Step | What runs | `made` |
| --- | --- | --- |
| program start | definition sets it | 0 |
| `Pen box[5];` | `Pen()` for box[0] .. box[4] | 5 |
| `Pen extra;` | `Pen()` once | 6 |

### Worked example: an ID generator
```cpp
class Order {
    static int nextId;
public:
    int id;
    Order() { id = ++nextId; }
};
int Order::nextId = 100;
```
| Object created | `nextId` before | `++nextId` gives | object's `id` |
| --- | --- | --- | --- |
| `a` | 100 | 101 | 101 |
| `b` | 101 | 102 | 102 |
| `c` | 102 | 103 | 103 |

`nextId` is shared (one value moving forward); `id` is non-static (each order keeps its own number). This "shared counter, private copy" pattern is the classic use of static data.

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

### Trace of that program
| Line | Event | `count` |
| --- | --- | --- |
| `Counter a, b;` | two constructors | 2 |
| first print | | prints 2 |
| `Counter c;` (inner block) | constructor | 3 |
| second print | | prints 3 |
| `}` | `c` goes out of scope, destructor runs | 2 |
| third print | | prints 2 |

### Why no `this`?
When you call `obj.f()`, C++ secretly passes the address of `obj` to `f`; inside, that address is called `this`, and a bare member name like `seconds` really means `this->seconds`. A static function is called as `Class::f()` with **no object**, so no address is passed and there is no `this`. That one fact explains all three rules:

| Rule | Reason |
| --- | --- |
| Cannot use non-static members directly | `seconds` means `this->seconds`, and there is no `this` |
| Cannot be `const` | `const` after a function means "will not change `*this`"; there is no `*this` to protect |
| Cannot be `virtual` | virtual calls choose the function from the **object's** real type; there is no object |

### What a static function CAN do
```cpp
class Account {
    double balance;
public:
    Account(double b) : balance(b) {}
    static void addBonus(Account& a, double x) { a.balance += x; }  // OK: through an object
};
Account acc(500);
Account::addBonus(acc, 50);    // acc.balance is now 550
```
It has no `this`, but if you **hand it an object**, it may use that object's members, even private ones, because it is still a member of the class.

Ways to call a static function, with `Counter c;`:

| Call | Legal? |
| --- | --- |
| `Counter::getCount()` | Yes (preferred) |
| `c.getCount()` | Yes (the object is only used to find the class) |
| `Counter.getCount()` | No (that is Java syntax) |

The reverse direction is always fine: a **non-static** function may use static members, even as `this->count`.

## 5.4 Static vs Non-static

|  | Non-static member | Static member |
| --- | --- | --- |
| Copies | One per object | One per class |
| Access | `obj.member` | `Class::member` (or via object) |
| `this` pointer | Yes | No |
| Can access non-static data | Yes | Only through an object |
| Lifetime | Object's lifetime | Whole program |

### Worked example: memory saved by static
A `Sensor` class holds a 4 KB calibration table that is the same for every sensor, and the system keeps 2,000 sensors.

| Design | Memory for the tables |
| --- | --- |
| Table is non-static (a copy in every object) | 2,000 × 4 KB = 8,000 KB |
| Table is static (one copy for the class) | 4 KB |
| Saving | 8,000 − 4 = **7,996 KB** |

### Choosing: static or not?
Ask: "Is there **one value for the whole class**, or **one value per object**?"

| Field | One per class or per object? | Make it |
| --- | --- | --- |
| A car's plate number | per object | non-static |
| Road-tax rate for all cars | per class | static |
| Number of `Car` objects alive | per class | static |
| A student's name | per object | non-static |

A common bug is making a per-object value static: every constructor then overwrites the one shared copy, and all objects show the last value.

```cpp
class Student {
    static string name;     // BUG: should be non-static
public:
    Student(string n) { name = n; }
    void print() { cout << name; }
};
string Student::name = "";
Student ali("Ali"), sara("Sara");
ali.print();                // prints Sara!
```

The opposite bug is forgetting `static` on a counter: `int count = 0;` inside the class gives every object its own counter, and each one just holds 1.

## 5.5 Static Members with Inheritance and Templates

### Inheritance: one copy, shared with derived classes
A derived class does **not** get its own copy of an inherited static member. `Circle::total` and `Shape::total` are two names for the same variable. Every derived constructor calls the base constructor first, so derived objects are counted too.

```cpp
class Shape  { public: static int total; Shape() { total++; } };
int Shape::total = 0;
class Circle : public Shape { };
class Square : public Shape { };
Circle c1, c2;  Square s;  Shape sh;
// Shape::total == Circle::total == Square::total == 4
```

If the derived class **declares its own** static with the same name, it **hides** the base one and there are now two separate variables. Inside the derived class, the name finds the derived member.

Static functions are bound at **compile time** from the class named in the code. A static function in a derived class only hides the base version; it does not override it. A call to `name()` written inside a base-class member function always calls the base `name()`, even when the object is really a derived object.

### Templates: one copy per instantiation
Each template instantiation is a **different class**, so each has its own static members.

```cpp
template <typename T>
class Box { public: static int made; Box() { made++; } };
template <typename T> int Box<T>::made = 0;
Box<int> a, b;  Box<double> c;
// Box<int>::made == 2, Box<double>::made == 1
```
This is used on purpose in the "curiously recurring template" trick: `struct Car : Counted<Car> {}` and `struct Bike : Counted<Bike> {}` each get their own counter from their own base class.

## 5.6 Other Uses of `static`

- **Static local variable:** initialized **once**, keeps its value between calls.

```cpp
void f() { static int n = 0; n++; cout << n << " "; }
f(); f(); f();          // 1 2 3
```

- **Static global/function:** visible only inside its own file (internal linkage).

### Why does a static local keep its value?
A normal local lives on the stack and is destroyed when the function returns. A static local is stored with the globals, so it survives between calls. Its initialiser runs **only the first time** control reaches the line; later calls skip that line.

### Worked example: static and normal locals side by side
```cpp
void ring() {
    static int calls = 0;
    int local = 0;
    calls++;
    local++;
    cout << calls << local << " ";
}
ring(); ring(); ring();     // 11 21 31
```
| Call | `calls` after | `local` after | Printed |
| --- | --- | --- | --- |
| 1 | 1 | 1 | `11` |
| 2 | 2 | 1 (re-created as 0) | `21` |
| 3 | 3 | 1 | `31` |

### Worked example: the initialiser runs once
```cpp
int first(int x) {
    static int saved = x;   // runs on the FIRST call only
    return saved;
}
int a = first(5);   // saved = 5
int b = first(9);   // line skipped, saved is still 5
// a == 5, b == 5
```

### Worked example: static local inside a loop
```cpp
int total = 0;
for (int i = 0; i < 4; i++) {
    static int s = 10;
    s += i;
    total += s;
}
```
| i | `s` after `s += i` | `total` |
| --- | --- | --- |
| 0 | 10 | 10 |
| 1 | 11 | 21 |
| 2 | 13 | 34 |
| 3 | 16 | 50 |

If `s` were a normal local, it would be reset to 10 every pass and the total would be 10 + 11 + 12 + 13 = 46.

Two more facts about static locals:
- A static local inside a **member function** is shared by **all objects** of the class (it belongs to the function, not to an object).
- In a **recursive** function, every level of the recursion shares the same static local.

### Static at file scope
```cpp
// util.cpp
static int helper() { return 42; }   // only code in util.cpp can call helper
static int hits = 0;                 // only util.cpp can see hits
```
This is a completely different meaning: here `static` means "private to this file". Another `.cpp` file may even have its own `helper` without a clash.

| Where `static` is written | What it means |
| --- | --- |
| Data member in a class | one copy for the whole class |
| Member function in a class | called without an object, no `this` |
| Local variable in a function | created once, keeps its value between calls |
| Global variable or free function | visible only in its own source file |

## 5.7 When Static Objects Are Built and Destroyed

When a static member or static local is an **object** with a constructor, timing matters:

| Kind | Built | Destroyed |
| --- | --- | --- |
| Static data member (`Logger App::log;`) | before `main` starts | after `main` ends |
| Static local (`static Pool p;` in a function) | the first time the function reaches that line | after `main` ends |

```cpp
struct Pool { Pool() { cout << "P "; } };
Pool& getPool() { static Pool p; return p; }
int main() {
    cout << "M ";
    getPool();     // builds p: prints P
    getPool();     // p already exists: prints nothing
    cout << "E";
}
// Output: M P E
```
With a static **data member** of type `Pool` instead, `P` would print **before** `M`. Creating objects of the class never builds the static member again, because it is not stored inside them.

**Singletons.** Since C++11, the first-use rule is also **thread-safe**: if two threads call the function at once, one builds the static local and the other waits. That gives the simplest safe singleton (often called the Meyers singleton):

```cpp
class Settings {
    Settings() {}                         // nobody else can create one
public:
    static Settings& instance() {
        static Settings s;                // built once, on first use
        return s;
    }
};
```

**Warning on threads in general:** only the *initialisation* is protected. A plain `count++` on a static counter from many threads at once is still a data race; use `std::atomic<int>` or a lock.

## 5.8 How Java and Python Differ

| Point | C++ | Java | Python |
| --- | --- | --- | --- |
| Declare shared data | `static int n;` + outside definition | `static int n;` (no outside definition) | a class attribute `n = 0` in the class body |
| Call a static method | `Class::f()` | `Class.f()` | `Class.f()` (`@staticmethod` or `@classmethod`) |
| Static local variables | allowed | **not allowed** (compile error) | not available |
| Static method in a subclass | hides, never overrides | hides, never overrides (`Parent p = new Child(); p.who()` calls `Parent.who`) | — |
| One-time setup code | constructors of static objects | `static { ... }` block, runs once when the class loads | code in the class body |

Java extras that appear in questions:
- `Box b = null; b.count` reads the static field without a `NullPointerException`, because static access uses only the declared type.
- Order when objects are made: the static block runs **once**; then, for each object, instance blocks run before the constructor body.

Python extra: `cls.n += 1` inside a `@classmethod` called on a **subclass** reads the parent's value but then **creates a new attribute on the subclass**, so the subclass ends up with its own copy. Assigning `self.n = ...` likewise creates a per-object attribute that hides the class attribute.

## 5.9 Common Mistakes to Avoid

1. **Forgetting the outside definition** (before C++17): the code compiles but the linker reports "undefined reference".
2. **Repeating `static` in the definition:** write `int Counter::count = 0;`, not `static int Counter::count = 0;`.
3. **Defining the member in a header** included by several `.cpp` files: multiple-definition linker error. Use one `.cpp` file, or `static inline` in C++17.
4. **Using a non-static member inside a static function:** `x` means `this->x`, and there is no `this`. Pass an object in instead.
5. **Marking a static function `const` or `virtual`:** both are compile errors.
6. **Forgetting the copy constructor in a counting class:** the default copy constructor does not run `count++`, but the destructor still runs `count--`, so passing objects by value makes the count too low.
7. **Thinking assignment creates an object:** `c = a;` between two existing objects calls `operator=`, not a constructor, so a counter does not change.
8. **Making a per-object value static:** every new object overwrites it and all objects show the last value.
9. **Expecting `sizeof` to include static members:** it never does.
10. **Assuming access rules disappear:** a `private static` member still cannot be used from `main`.
11. **Expecting each template type or derived class to share one counter:** templates give one copy per instantiation; plain inheritance gives one shared copy.
12. **Expecting static data to be shared between two running programs:** each process has its own copy. Two servers with a static ID counter will issue the same IDs.

## 5.10 Check Yourself (answers below)

1. A class has `int a; int b; static int c[50];` and int is 4 bytes. What is `sizeof` an object?
2. What is printed?
   ```cpp
   class T { public: static int n; T() { n += 3; } };
   int T::n = 1;
   int main() { T x, y; cout << T::n; }
   ```
3. Why does `static void reset() { value = 0; }` fail to compile when `value` is a non-static member?
4. What is printed by `int g() { static int k = 0; k += 2; return k; }` when called as `g(); g(); cout << g();`?
5. A static data member of type `Logger` prints `L` in its constructor. `main` prints `M`, then creates two objects of the class. What is the full output?
6. `Box<int>` and `Box<char>` both have `static int made;` and each constructor does `made++`. After creating two `Box<int>` and three `Box<char>` objects, what is `Box<int>::made`?

**Answers:**

1. `8` (only `a` and `b` are inside the object; the static array is stored once, outside).
2. `7` (starts at 1, then +3 for x and +3 for y).
3. A static function has no `this`, and `value` means `this->value`. Use a static member, or pass an object: `static void reset(T& t) { t.value = 0; }`.
4. `6` (k becomes 2, then 4, then 6; the initialiser `= 0` runs only once).
5. `L M` (the static member is built before `main`; creating objects does not build it again).
6. `2` (each template instantiation is a separate class with its own counter).

## 5.11 Quick Revision Box

- Static member = **one shared copy** per class.
- Define static data **outside** the class (or `inline` in C++17). Do not repeat `static` there; define it in exactly one `.cpp` file.
- Static data with no initial value starts at **0**. Static members are not counted in `sizeof`; a class with only static members has size 1.
- Static functions have **no `this`**, so no direct access to non-static members (but they can use an object passed in). They cannot be `const` or `virtual`.
- Call with `Class::name()`; works with zero objects. Calling through an object also works.
- Derived classes share the base's static member; each template instantiation gets its own.
- Static local: initialised once, on first use; shared by all objects and all recursive calls. Thread-safe initialisation since C++11.
- Static data members are built before `main`; all static objects are destroyed after `main`.
- In a counting class, count in **every** constructor, including the copy constructor.
- Static is per process, not shared between programs or servers. `count++` from many threads needs `std::atomic`.
- Java: no static locals, static methods hide instead of override, static blocks run once. Python: class attributes play the role of static data.
- Typical use: object counters, shared configuration, ID generators.

---

# 6. Overloading

## 6.1 The Big Idea

**Overloading** lets you give the **same name** to several functions (or operators) that do **different jobs** depending on their arguments. The compiler chooses the right one at **compile time**.

You already use overloading every day without noticing. `3 + 4` adds two ints, `2.5 + 1.5` adds two doubles, and `string("ab") + "cd"` joins text. One symbol, three different jobs. Overloading simply lets **your own** functions and classes join in.

### Analogy: The word "open"

You *open* a door, a bottle, a file and a bank account. One word, but the action depends on what you apply it to.

### Why does it work like this?
When the compiler sees a call such as `add(2, 3)`, it looks at the **name** and the **types of the arguments** together. Inside the compiler each function is really known by its *signature*: name + parameter types (for example `add(int,int)` and `add(double,double)`). So two functions with the same name are not a clash, as long as their parameter lists differ. Because all of this is worked out from the types written in the code, the choice is made **before the program runs**. That is why overloading is called **static** (compile-time) **polymorphism**, while virtual functions are **dynamic** (run-time) polymorphism.

> **How to study this chapter:** for each code box, cover the output, decide which overload runs and why, then check. Most NSCT questions on this topic are "which function is called?" or "what does this print?".

## 6.2 Function Overloading

Functions with the **same name** must differ in the **number**, **type** or **order** of parameters.

```cpp
int    add(int a, int b)           { return a + b; }
double add(double a, double b)     { return a + b; }
int    add(int a, int b, int c)    { return a + b + c; }

cout << add(2, 3) << " " << add(2.5, 1.5) << " " << add(1, 2, 3);
```

**Output:** `5 4 6`

Trace it call by call:

| Call | Argument types | Overload chosen | Result |
| --- | --- | --- | --- |
| `add(2, 3)` | int, int | `add(int, int)` (exact) | 5 |
| `add(2.5, 1.5)` | double, double | `add(double, double)` (exact) | 4.0, printed as `4` |
| `add(1, 2, 3)` | int, int, int | `add(int, int, int)` (only one with 3 parameters) | 6 |

### Rules

| Rule | Detail |
| --- | --- |
| Return type alone is **not enough** | `int f(int)` and `double f(int)` cause a compile error. |
| Parameter names do not matter | Only types and count do. |
| `const` on a member function **counts** | `void f()` and `void f() const` are different overloads. |
| Ambiguity | `add(2, 3.5)` with the overloads above is **ambiguous** (both arguments need a conversion), so it does not compile. |
| Default arguments | Can make a call ambiguous: `f(int)` and `f(int, int = 5)` clash on `f(1)`. |
| Overloading vs overriding | Overloading = same scope, different parameters. Overriding = base/derived, same signature. |

**Why is the return type not enough?** A call like `f(3);` may ignore the result completely. The compiler must pick the function from the call alone, and the call shows only the arguments, never the type you want back.

**Two more signature facts worth knowing:**
- A top-level `const` on a **value** parameter is ignored: `void set(int x)` and `void set(const int x)` are the **same** function, so defining both is a redefinition error.
- `const` on a **reference** (or pointer target) **does** count: `void show(int&)` and `void show(const int&)` are two overloads. A non-const variable picks `int&`; a const variable or a literal such as `3` can only bind to `const int&`.

**Resolution order:** exact match → promotion (`char`→`int`) → standard conversion (`int`→`double`) → user-defined conversion.

### Why this order?
Each step down the list changes the value more, or costs more work. An exact match changes nothing. A **promotion** widens a small type without losing anything (`char`, `short` and `bool` → `int`; `float` → `double`). A **standard conversion** may change the value (`double` → `int` drops the fraction, `int` → `double`, pointer → `bool`). A **user-defined conversion** calls your own constructor or conversion operator. The compiler prefers the gentlest change.

### Worked example: ranking the candidates
```cpp
void f(int)    { cout << "int "; }
void f(double) { cout << "double "; }

short s = 4;  f(s);     // int     (short→int is a promotion)
f(2.5f);                // double  (float→double is a promotion)
f('A');                 // int     (char→int is a promotion)
f(10L);                 // ambiguous! long→int and long→double are both conversions
```
| Argument | to `f(int)` | to `f(double)` | Winner |
| --- | --- | --- | --- |
| `short` | promotion | conversion | `f(int)` |
| `float` | conversion | promotion | `f(double)` |
| `char` | promotion | conversion | `f(int)` |
| `long` | conversion | conversion | tie → **compile error** |

### Worked example: standard beats user-defined
```cpp
void label(bool b)   { cout << "bool "; }
void label(string s) { cout << "string "; }

label("hello");          // bool !
label(string("hello"));  // string
```
`"hello"` is a `const char*`. Turning a pointer into `bool` is a **standard** conversion; turning it into `std::string` needs the string constructor, a **user-defined** conversion. Standard ranks higher, so the surprising answer is `bool`. This is a favourite exam trap.

### Worked example: multiple arguments
```cpp
void f(int a, double b) { cout << "id"; }
void f(double a, int b) { cout << "di"; }
f(1, 2);   // compile error: ambiguous
```
A winner must be **at least as good on every argument and better on at least one**. `f(int, double)` wins on the first argument but loses on the second; `f(double, int)` is the reverse. Nobody wins, so the call is ambiguous.

### Default arguments and overloads
```cpp
void report(string m, int level = 1) { cout << m << level << " "; }
void report(int code)                { cout << "code" << code << " "; }

report("x");      // x1     (only the string version can take a string literal)
report(5);        // code5
report("y", 3);   // y3
```
Default arguments are filled in **at the call**. They are fine as long as no call can match two functions equally well.

### Constructors overload too
```cpp
struct T {
    T()         { cout << "A"; }
    T(int)      { cout << "B"; }
    T(int, int) { cout << "C"; }
    T(double)   { cout << "D"; }
};
T a; T b(2); T c(2.5f); T d{1, 2};   // prints ABDC
```
`2.5f` is a float, so promotion to `double` beats conversion to `int`: `D`.

### Trap: a derived class hides base overloads
```cpp
struct Printer      { void print(int n)    { cout << n; } };
struct ColorPrinter : Printer { void print(string s) { cout << s; } };

ColorPrinter cp;
cp.print(42);      // compile error: print(string) HIDES Printer::print(int)
```
Name lookup stops at the first class that has the name. Because `ColorPrinter` declares `print`, the base version is not even considered. Fix: write `using Printer::print;` inside `ColorPrinter`, which brings the base overloads into the same scope so they overload together.

### Overloading uses the declared type, not the real object
```cpp
struct Animal { virtual ~Animal() {} };
struct Dog : Animal {};
void speak(Animal&) { cout << "animal "; }
void speak(Dog&)    { cout << "dog "; }

Dog d;  Animal& a = d;
speak(a);   // animal   (a is declared Animal&)
speak(d);   // dog
```
Overload choice happens at compile time, from the **static (declared)** type. Only virtual function calls look at the real object at run time.

### How other languages differ
| Language | Overloading by parameters? | Notes |
| --- | --- | --- |
| C++ | Yes | Rules above. |
| Java | Yes | Tries in phases: exact/widening first, then boxing (`int`→`Integer`), then varargs last. `f(null)` with `f(String)` and `f(Integer)` is ambiguous. A `char` argument widens to `int`. |
| Python | **No** | A second `def` with the same name **replaces** the first. Use default arguments, `*args` or `functools.singledispatch` instead. |
| C | **No** | Every function needs a unique name. |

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

### Why does it work like this?
`a + b` is just a nicer way to write a function call. The compiler rewrites it as `a.operator+(b)` (member) or `operator+(a, b)` (non-member) and then uses the normal overloading rules. So everything in 6.2 applies to operators too.

### Trace of the Point program
| Line | Function called | Value printed | `a` afterwards |
| --- | --- | --- | --- |
| `a + b` | `a.operator+(b)` → (1+3, 2+4) | (4,6) | (1,2) |
| `a == b` | `a.operator==(b)` → false | 0 | (1,2) |
| `++a` | `a.operator++()`: change, return `*this` | (2,3) | (2,3) |
| `a++` | `a.operator++(0)`: copy old, change, return copy | (2,3) | (3,4) |
| `a` | `operator<<(cout, a)` | (3,4) | (3,4) |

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

### Worked example: precedence does not change
```cpp
struct N {
    int v;
    N operator+(const N& o) const { cout << "+"; return {v + o.v}; }
    N operator*(const N& o) const { cout << "*"; return {v * o.v}; }
};
N a{1}, b{2}, c{3};
N r = a + b * c;      // prints *+   and r.v is 7
```
Even with your own functions, `a + b * c` means `a + (b * c)`: `*` runs first.

### Worked example: why `5 + p` fails with a member operator
```cpp
struct Point {
    int x;
    Point(int v) : x(v) {}                       // allows int → Point
    Point operator+(const Point& o) const { return Point(x + o.x); }
};
Point p(1);
Point q = p + 5;      // OK: p.operator+(Point(5))
Point r = 5 + p;      // ERROR: 5.operator+(p)? int has no members
```
A member operator needs your object on the **left**. The fix is a non-member:
```cpp
Point operator+(const Point& a, const Point& b) { return Point(a.x + b.x); }
```
Now the compiler may convert **either** side through `Point(int)`, so both `p + 5` and `5 + p` compile. Rule of thumb: **symmetric** operators (`+ - * / == <`) as non-members; operators that **change the left object** (`+= -= =`, `++`, `[]`) as members.

### Worked example: returning `*this` by reference
```cpp
struct Total {
    int t;
    Total& operator+=(int x) { t += x; return *this; }
};
Total a{10};
(a += 5) += 5;        // a.t is 20
```
| Step | What happens | a.t |
| --- | --- | --- |
| `a += 5` | adds 5, returns a reference to `a` | 15 |
| `... += 5` | works on `a` again | 20 |

If `operator+=` returned `Total` **by value**, the second `+= 5` would change a temporary copy, and `a.t` would stay 15. The same idea makes `cout << a << b` work: each `<<` returns the stream itself by reference, so the next `<<` has a left operand.

### Worked example: prefix vs postfix
```cpp
Counter c(5);           // uses the Counter class with the same ++ pair as Point
Counter d = c++;        // d = 5, c = 6   (postfix returns the OLD copy)
Counter e = ++c;        // c = 7, e = 7   (prefix returns the UPDATED object)
```
Postfix must keep the old value in a local copy and return that copy by value (a reference to a local would dangle). This extra copy is why `++it` is preferred over `it++` for class types such as iterators.

### Other useful operators
**Subscript `[]` with const and non-const versions:**
```cpp
class Row {
    int d[3] = {1, 2, 3};
public:
    int& operator[](int i)       { return d[i]; }   // lets you write a[0] = 9
    int  operator[](int i) const { return d[i]; }   // read-only, for const objects
};
```
Returning `int&` is what allows `a[0] = 9` to store into the array.

**Function call `()` (a "functor"):**
```cpp
struct Multiplier {
    int k;
    int operator()(int x) const { return k * x; }
};
Multiplier triple{3};
cout << triple(4) + triple(1);    // 12 + 3 = 15
```

**Conversion operator:**
```cpp
class Fraction {
    int n, d;
public:
    Fraction(int a, int b) : n(a), d(b) {}
    operator double() const { return (double)n / d; }
};
Fraction f(3, 4);
double x = f + 1;     // f → 0.75, then 0.75 + 1 = 1.75
```
Mark conversions `explicit` when silent conversion would be surprising. An `explicit operator bool()` still works in `if (c)`, `while (c)` and `!c`, but blocks `c + 1`. An `explicit` constructor stops `weigh(3.5)` from quietly turning `3.5` into a `Kg` object; you must write `weigh(Kg(3.5))`.

**Comparison for sorting:** `std::sort` uses `operator<` by default, so defining `bool operator<(const Emp& o) const { return age < o.age; }` lets you sort a `vector<Emp>` by age with a plain `sort(v.begin(), v.end())`.

### Good design and things to avoid
- Make the meaning **obvious**: `+` on Money adds amounts. Making `+` on a Logger write to a file would only confuse readers.
- Write `+=` as a member first, then build `+` from it: `Matrix operator+(Matrix a, const Matrix& b) { a += b; return a; }`.
- In `operator=`, guard against **self-assignment** (`if (this == &other) return *this;`) when you free memory before copying, or `b = b` would copy from memory it just deleted.
- Before C++20, defining `==` does **not** give you `!=`; write both.
- Avoid overloading `&&`, `||` and `,`: the overloaded `&&` is a normal function call, so **both** operands are always evaluated and short-circuiting is lost.

### How other languages differ
| Language | Operator overloading |
| --- | --- |
| Java | **Not allowed** for programmers. The language itself overloads `+` for String: `1 + 2 + "3" + 4 + 5` gives `"3345"` (left to right: 3, then text from there on). |
| Python | Special methods: `__add__` (+), `__eq__` (==), `__lt__` (<), `__len__`, `__str__`/`__repr__`. If `__add__` cannot handle the other type, Python tries the right operand's `__radd__`. Python 3 builds `!=` from `__eq__` automatically, and `a > b` falls back to `b < a` if only `__lt__` exists. |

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

### Why does one `<<` work for files, the console and strings?
`ofstream`, `ostringstream` and `cout` are all kinds of `ostream` (they inherit from it). Because your `operator<<` takes an `ostream&`, the same function can write a Student to the screen, to a file or into a string. Write it once, use it everywhere.

### Worked example: reading points back with `>>`
```cpp
struct Pt { int x, y; };
istream& operator>>(istream& in, Pt& p) {
    char c;
    return in >> c >> p.x >> c >> p.y >> c;     // reads ( x , y )
}
istringstream ss("(4,7) (1,2)");
Pt a, b;
ss >> a >> b;          // a = (4,7), b = (1,2)
```
| Read into | Text consumed | Value |
| --- | --- | --- |
| `c` | `(` | skipped |
| `p.x` | `4` | 4 |
| `c` | `,` | skipped |
| `p.y` | `7` | 7 |
| `c` | `)` | skipped |

Returning `in` lets `ss >> a >> b` go straight on to `b`.

### Worked example: a round trip that loses data
```cpp
{ ofstream f("s.txt"); f << Student{"Ali Khan", 7}; }   // file: 7 Ali Khan
Student t;
ifstream g("s.txt");
g >> t;                // t.roll = 7, t.name = "Ali"
```
`>>` into a string stops at the first space, so the surname is lost. **The reader must match the writer exactly.** For names with spaces, write a delimiter or the length, and read the name with `getline`.

### Worked example: fields read in the wrong order
```cpp
stringstream ss;
ss << 12 << ' ' << 3.5;      // roll, then gpa  → "12 3.5"
double gpa; int roll;
ss >> gpa >> roll;           // gpa = 12, roll = 3 (stops at '.')
```
Deserialization must read the fields in **the same order** and with **the same types** as they were written.

### Which structs are safe for raw binary?
| Struct | Safe with `write((char*)&s, sizeof s)`? | Why |
| --- | --- | --- |
| `{ int id; double gpa; char name[20]; }` | Yes (same platform) | All data is inside the object. |
| `{ int id; std::string name; }` | **No** | The text lives on the heap; only the pointer is saved. |
| `{ int id; std::vector<int> marks; }` | **No** | Elements live on the heap. |
| `{ int id; int* marks; }` | **No** | Only the address is saved. |

`sizeof` is fixed at compile time (for example a Student with an int and a std::string is 40 bytes with g++ on 64-bit Linux), so it can never include text of any length.

### In other languages
- **Java:** a class implements the marker interface `Serializable`; `ObjectOutputStream.writeObject()` and `ObjectInputStream.readObject()`; fields marked **`transient`** are not saved.
- **Python:** `pickle` (Python only; never unpickle untrusted data), `json` (portable).
- Common portable formats: **JSON, XML, Protocol Buffers**.

More details that exam questions use:
- In Java every non-transient field must itself be `Serializable`. If `Order` has an `Address` field and `Address` is not `Serializable`, `writeObject` throws `NotSerializableException: Address`. A `transient` field comes back with its default value (`null`, `0`, `false`).
- Loading a pickle can **run code** chosen by whoever made it, so pickles from users are a remote-code-execution risk. Accept JSON and validate it.
- Portable formats can change types: Python `json` turns a tuple `(90, 85)` into a JSON array, which loads back as the list `[90, 85]`.
- When a C++ service, a Python script and a Java app must all read the data, choose a language-neutral format (JSON, XML, Protocol Buffers).

**Exam tips**
- Saving an object's state to a file → **serialization**.
- A Java field that must not be saved (e.g. a password) → `transient`.
- Writing an object with a pointer member in raw binary saves only the **address**, so loading it later is broken.

## 6.5 Common Mistakes to Avoid
1. **Overloading on return type only:** `int f(int)` and `double f(int)` do not compile.
2. **Thinking parameter names or a by-value `const` make a new overload:** `f(int a)` / `f(int b)` / `f(const int a)` are all the same function.
3. **Forgetting promotions:** `f(short)` goes to `f(int)` before `f(double)`; `f(2.5f)` goes to `f(double)`.
4. **Expecting `"hello"` to pick `f(string)` over `f(bool)`:** pointer → bool is a standard conversion and wins.
5. **Mixing defaults and overloads:** `f(int)` with `f(int, int = 5)` makes `f(1)` ambiguous.
6. **Adding a same-named function in a derived class** and expecting the base overloads to still be visible. They are hidden; add `using Base::name;`.
7. **Writing a "new override" with a different parameter type:** `show(double)` in Derived does not override `virtual show(int)`; it hides it.
8. **Postfix returning a reference** to its local copy (dangling) or prefix returning a copy (breaks chaining).
9. **`operator+=` returning by value:** `(a += 2) += 3` then changes a temporary.
10. **Writing `operator<<` as a member:** then you must write `p << cout`, and `cout << p` will not compile.
11. **Serializing with raw `write()` when the class holds a `string`, `vector` or pointer.**
12. **Reading fields back in a different order, or with `>>` for text that contains spaces.**

## 6.6 Check Yourself (answers below)
1. Given `void f(int)` and `void f(double)`, which runs for `f('x')`, and which for `f(3.0f)`?
2. Why can `int area(int)` and `double area(int)` not live in the same scope?
3. A class has member `Point operator+(const Point&) const` and constructor `Point(int)`. Does `3 + p` compile? What is the fix?
4. `Counter c(1); Counter d = c++; Counter e = ++c;` What are c, d and e?
5. How many parameters does a member `operator==` declare? A non-member unary `operator!`?
6. Why is it wrong to save a `struct { int id; std::string name; }` with `write((char*)&s, sizeof s)`?

**Answers:**

1. `f('x')` calls `f(int)` (char → int is a promotion). `f(3.0f)` calls `f(double)` (float → double is a promotion).
2. Overloads must differ in their parameter lists; the return type is not part of the signature, so the two declarations conflict.
3. No. A member operator needs a Point on the left, and `3` has no members. Make `operator+` a non-member (friend) taking two `const Point&`, so either side can be converted.
4. c = 3, d = 1 (postfix returned the old value), e = 3 (prefix returned the updated value).
5. Member `operator==` declares 1 (the right operand). Non-member unary `operator!` declares 1 (its only operand).
6. `std::string` keeps its characters on the heap, so the file receives only a pointer. In a later run that address is meaningless. Save the id and the name's length and characters field by field.

## 6.7 Quick Revision Box

- Same name, **different parameter list** (count, type, order); return type does not count.
- Parameter names and a by-value `const` do not count; `const` on a reference or on a member function does.
- Overloading is resolved at **compile time** (static polymorphism), from the declared types of the arguments.
- Resolution order: exact → promotion → standard conversion → user-defined. A tie is a compile error (ambiguous).
- `const` member overloads are distinct.
- A same-named function in a derived class hides all base overloads; `using Base::f;` brings them back.
- Cannot overload `::`, `.`, `.*`, `?:`, `sizeof`, `typeid`. Precedence, associativity and operand count never change.
- `operator<<` is a non-member/friend; `=`, `[]`, `()`, `->` are members. Member operators list one parameter fewer.
- Postfix `++` takes a dummy `int` and returns the old value by copy; prefix returns `*this` by reference (faster).
- Return `*this` by reference from `=`, `+=` and stream operators so calls can chain.
- Serialization = object → bytes/text; deserialization = back again. Read fields in the same order you wrote them.
- Raw binary saves only addresses for `string`, `vector` and pointers. Java skips `transient` fields. Never unpickle untrusted data; prefer JSON for portability.

---

# 7. Composition and Aggregation

## 7.1 The Big Idea

Sometimes objects are built **from other objects**. This is a **"has-a"** relationship, in contrast to inheritance's **"is-a"** relationship.

| Relationship | Question to ask | Example |
| --- | --- | --- |
| Inheritance | Is a *Dog* an *Animal*? Yes → **is-a** | `class Dog : public Animal` |
| Composition / Aggregation | Does a *Car* have an *Engine*? Yes → **has-a** | `Engine e;` inside `Car` |

**Design rule:** *prefer composition over inheritance* when the relationship is "has-a". It is more flexible and gives looser coupling.

Every "has-a" link answers one more question: **who is in charge of the part's life?**
- If the whole **owns** the part (makes it, keeps it, destroys it), that is **composition**.
- If the whole only **points to** a part that someone else made and keeps, that is **aggregation**.
- If one object only **uses** another for a while (for example as a function parameter), that is a plain **association**.

> **How to study this chapter:** for every class diagram or code box, ask two questions out loud: "Is it is-a or has-a?" and "If the whole dies, does the part die too?" Those two questions answer most NSCT items on this topic.

### Why does it work like this?
Real things are made of parts. A program that copies the real world is easier to understand, so we let a `Car` object contain an `Engine` object, exactly as a real car contains an engine. Inheritance would say "a Car **is** an Engine", which is false and would give `Car` all of `Engine`'s public functions (such as `rebore()`), which makes no sense for a car.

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

### Why does it work like this?
When the `Car` constructor body starts running, it is allowed to use `e` (for example `e.start()`). That is only safe if `e` is **already built**. So C++ builds every member object first, then runs the owner's constructor body.

On the way out the reverse is true: the `Car` destructor body might still use `e` (for example `e.stop()`), so `e` must still be alive while `~Car()` runs. Only after the body ends are the members destroyed.

**Analogy: building and demolishing a house.** You lay the bricks (members) before you paint the walls (owner's constructor body). When you demolish it, you take the paint and fittings off first (owner's destructor body), and the bricks come down last.

### Worked example: tracing the Car program

| Step | What happens | Printed |
| --- | --- | --- |
| 1 | `Car c;` starts. Members are built first: `e` | Engine built |
| 2 | Now the `Car()` body runs | Car built |
| 3 | `main` ends, `c` goes out of scope. `~Car()` body runs first | Car destroyed |
| 4 | Members are destroyed after the body: `e` | Engine destroyed |

**Memory trick:** construction goes **inside → out** (part, then whole); destruction goes **outside → in** (whole, then part). Destruction is always the exact mirror of construction.

### Several member objects: declaration order wins
When a class has more than one member object, they are built **in the order they are declared in the class**, not in the order you write them in the constructor's initializer list. They are destroyed in **reverse** declaration order.

```cpp
struct Part {
    string n;
    Part(string s) : n(s) { cout << "+" << n << " "; }
    ~Part()                { cout << "-" << n << " "; }
};
struct Laptop {
    Part screen;                         // declared 1st
    Part battery;                        // declared 2nd
    Laptop() : battery("Battery"), screen("Screen") { cout << "+Laptop "; }
    ~Laptop() { cout << "-Laptop "; }
};
int main() { Laptop l; }
// Output: +Screen +Battery +Laptop -Laptop -Battery -Screen
```

Trace:

| Step | Rule used | Printed |
| --- | --- | --- |
| 1 | `screen` is declared first, so it is built first (the list order is ignored) | +Screen |
| 2 | `battery` is declared second | +Battery |
| 3 | Constructor body | +Laptop |
| 4 | Destructor body | -Laptop |
| 5 | Last built, first destroyed | -Battery |
| 6 | First built, last destroyed | -Screen |

The compiler gives a `-Wreorder` warning when the list order differs from the declaration order, because the code *looks* as if `battery` comes first.

### Adding a base class
If the owner also inherits from a base class, the full order is:

1. **Base class** constructor
2. **Member objects**, in declaration order
3. The owner's **constructor body**

Destruction is the exact reverse: owner's destructor body, then members (reverse order), then the base.

```cpp
struct Base { Base() { cout << "+Base "; } ~Base() { cout << "-Base "; } };
struct Laptop : Base { /* same members and bodies as above */ };
// Output: +Base +Screen +Battery +Laptop -Laptop -Battery -Screen -Base
```

### Arrays of member objects
An array member builds each element in index order (0, 1, 2 ...) and destroys them in reverse.

```cpp
struct Wheel { Wheel() { cout << "W"; } ~Wheel() { cout << "w"; } };
struct Bike  { Wheel w[2]; Bike() { cout << "B"; } ~Bike() { cout << "b"; } };
int main() { Bike b; }
// Output: WWBbww
```

### Parts that need arguments: the member initializer list
If a part has **no default constructor**, the owner **must** build it in the member initializer list. Assigning it inside the constructor body is too late, because members are built before the body runs.

```cpp
struct Point  { int x, y; Point(int a, int b) : x(a), y(b) {} };   // no default constructor
struct Circle {
    Point c;
    int r;
    Circle(int x, int y, int rr) : c(x, y), r(rr) {}   // c built here, with arguments
};
Circle k(2, 3, 5);
cout << k.c.x + k.c.y + k.r;   // 2 + 3 + 5 = 10
```

If you wrote `Circle(int x, int y, int rr) { c = Point(x, y); r = rr; }` the code would **not compile**: before the body runs, C++ would try to build `c` with `Point()`, which does not exist. The same rule applies to `const` members and reference members: they must be set in the initializer list.

### Composition through an owned pointer
Composition does not *always* mean a plain member object. A class can also **own** a part that it creates with `new` (or, better, with `std::unique_ptr`). It is still composition if the whole creates the part and destroys it in its destructor.

```cpp
class House {
    unique_ptr<Room> kitchen = make_unique<Room>();   // House owns the Room
};   // when a House is destroyed, unique_ptr deletes the Room automatically
```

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

### Why does it work like this?
`Department` stores only an **address** (`Teacher*`). Destroying a pointer does nothing to the object it points to, so when `d` dies the teacher is untouched. That is exactly what we want: the teacher was made by `main`, so `main` decides when the teacher dies.

### Worked example: tracing the Department program

| Step | Code | Teacher `t` | Department `d` | Printed |
| --- | --- | --- | --- | --- |
| 1 | `Teacher t("Dr. Khan");` | alive, name "Dr. Khan" | does not exist | |
| 2 | `Department d(&t);` | alive | alive, `d.t` holds `&t` | |
| 3 | `d.show();` | alive | alive | Dr. Khan |
| 4 | `}` inner block ends | alive | destroyed (only the pointer goes) | |
| 5 | `cout << t.name;` | alive | gone | Dr. Khan |

### Two rules that keep aggregation safe
1. **The whole must not `delete` a part it does not own.** If `~Department()` did `delete t;`, it would delete an object that `main` still owns (and `t` was not even made with `new`). That is undefined behaviour.
2. **The part must outlive the whole, or the whole must stop using it.** If the teacher is destroyed while a department still points to it, the pointer becomes **dangling**, and using it is undefined behaviour.

### One part, many wholes
Because the whole only stores an address, the **same** part can be shared by several wholes. One teacher can belong to two departments at once. A change made through one department is seen through the other, because there is only one teacher object.

## 7.4 Composition vs Aggregation vs Association

|  | Association | Aggregation | Composition |
| --- | --- | --- | --- |
| Meaning | "uses" | "has-a" (weak) | "owns / part-of" (strong) |
| Lifetime | Independent | Independent | Part dies with whole |
| Typical code | Pointer/reference parameter | Pointer/reference member | Member object (or owned `new`) |
| UML symbol | plain line | **hollow** diamond ◇ | **filled** diamond ◆ |
| Example | Doctor–Patient | Department–Teacher | House–Room |

**Quick test:** *If I delete the whole, should the part be deleted too?* **Yes → composition. No → aggregation.**

### Reading the UML diamond
The diamond is drawn on the **whole's** end of the line, never on the part's end.

```
House ◆──────── Room          (composition: House owns its Rooms)
Department ◇──── Teacher      (aggregation: Department refers to Teachers)
Doctor ────────── Patient     (association: they are linked, nobody owns anybody)
```

A number or range near a class end is the **multiplicity**: `1` (exactly one), `0..1` (zero or one), `*` or `0..*` (any number), `1..*` (at least one). In composition, a part can belong to **only one** whole at a time, so the whole's end is `1` (or `0..1`).

### Worked example: classifying scenarios
Use the two questions from 7.1 on each case.

| Scenario | is-a or has-a? | Part dies with whole? | Relationship |
| --- | --- | --- | --- |
| A Book and its Pages | has-a | Yes, pages are not reused | Composition |
| A Playlist and its Songs | has-a | No, songs stay in the library | Aggregation |
| A Car and the Driver who drives it today | uses | No | Association |
| A Manager and an Employee class | is-a (a manager is an employee) | not relevant | Inheritance |
| An Invoice and its line items | has-a | Yes, a line item is meaningless alone | Composition |
| A Club and its Members | has-a | No, members leave and join other clubs | Aggregation |

## 7.5 Copying: Composition Copies the Part, Aggregation Shares It

The relationship also changes what happens when you **copy** the whole.

```cpp
struct Battery { int charge = 100; };
struct Phone   { Battery b; };          // composition
struct Owner   { string name; };
struct Car     { Owner* o; };           // aggregation

Phone p1;  Phone p2 = p1;  p2.b.charge = 20;
cout << p1.b.charge << " " << p2.b.charge;   // 100 20

Owner ali{"Ali"};  Car c1{&ali};  Car c2 = c1;  c2.o->name = "Sara";
cout << c1.o->name << " " << c2.o->name;     // Sara Sara
```

Trace:
- `Phone p2 = p1;` copies the **whole Battery object**. `p2` now has its own battery. Changing `p2.b.charge` leaves `p1.b.charge` at 100.
- `Car c2 = c1;` copies only the **pointer**. Both cars point to the same `ali`. Changing the name through `c2` is seen through `c1`.

**Analogy:** photocopying a filled form (composition) gives you a second, separate form. Photocopying a page that says "see the file in room 5" (aggregation) gives you a second note pointing to the **same** file.

## 7.6 The Same Ideas in Java and Python

In **Java** and **Python**, every object variable is a **reference**, so a field always *refers* to an object. The difference between composition and aggregation is shown by **who creates the part** and **whether anyone else holds it**:
- The whole creates the part itself (`new Engine()` inside the class) and never hands it out → **composition**.
- The part is created outside and **passed in** (constructor parameter or setter) → **aggregation**.

There are no destructors to call by hand. A part object is removed by the garbage collector once **nothing** refers to it any more.

```java
// Java
class Engine { int hp = 120; }
class Car    { private final Engine e = new Engine(); }   // composition: Car makes its own Engine
class Driver { String name; Driver(String n) { name = n; } }
class Taxi   { Driver d; Taxi(Driver d) { this.d = d; } } // aggregation: Driver comes from outside

Driver ali = new Driver("Ali");
Taxi t = new Taxi(ali);
t = null;                         // the Taxi can be collected...
System.out.println(ali.name);     // ...but ali is still referenced, prints Ali
```

```python
# Python
class Engine:
    def __init__(self, hp): self.hp = hp
class Car:
    def __init__(self): self.engine = Engine(120)      # composition
class Driver:
    def __init__(self, name): self.name = name
class Taxi:
    def __init__(self, driver): self.driver = driver   # aggregation

d = Driver("Ali")
t1, t2 = Taxi(d), Taxi(d)
d.name = "Sara"
print(t1.driver.name, t2.driver.name)   # Sara Sara  (one shared Driver)
a, b = Car(), Car()
print(a.engine is b.engine)             # False      (each Car made its own Engine)
```

**Watch out in Java:** a field of object type that is never assigned is `null`. Calling a method on it throws a `NullPointerException`. In C++, a member object is always built, so this cannot happen with a plain member object (it can with an uninitialised pointer).

## 7.7 Why Prefer Composition over Inheritance?

| Problem with inheritance used for reuse | How composition fixes it |
| --- | --- |
| The child gets **every** public method of the parent, even ones that make no sense (a `Stack` that inherits from a list also gets `insert` in the middle) | The whole exposes only the methods it chooses and **delegates** the work to the part |
| The link is fixed at compile time | A part held through a pointer or interface can be **swapped at run time** (Strategy pattern) |
| A change in the parent can break every child (tight coupling, "fragile base class") | The whole depends only on the part's public interface (loose coupling) |
| Many combinations need many subclasses (class explosion) | Combine small parts instead: 3 engines × 3 gearboxes = 9 cars from 6 small classes |

### Worked example: counting classes
A game needs every combination of 3 weapons (sword, bow, staff) and 4 armours.
- **Inheritance:** one subclass per combination = 3 × 4 = **12** classes (plus the base).
- **Composition:** a `Hero` that *has* a `Weapon` and *has* an `Armour` = 3 weapon classes + 4 armour classes = **7** classes (plus `Hero`), and a hero can change weapon during the game.

### Delegation
**Delegation** means the whole answers a request by passing it to a part it holds:

```cpp
class Stack {
    vector<int> data;                          // composition
public:
    void push(int x) { data.push_back(x); }    // delegate to vector
    void pop()       { data.pop_back(); }
    int  top() const { return data.back(); }
    // vector's insert(), erase() and operator[] are NOT exposed
};
```

Use inheritance only when the child truly **is** a kind of the parent and can be used anywhere the parent is expected.

## 7.8 Common Mistakes to Avoid
1. **Mixing up the diamonds:** filled ◆ = composition (strong), hollow ◇ = aggregation (weak). The diamond sits at the **whole's** end.
2. **Thinking the initializer list sets the build order:** members are built in **declaration order**; the list order is ignored.
3. **Thinking the owner's constructor body runs first:** member objects are built **before** the body, and destroyed **after** the destructor body.
4. **Assigning a part in the constructor body when it has no default constructor:** it must go in the initializer list, or the code does not compile.
5. **Deleting a part you do not own:** in aggregation the whole must not `delete` the pointer it was given.
6. **Letting the part die first:** a whole that still points to a destroyed part holds a dangling pointer.
7. **Expecting a copy of an aggregate to get its own part:** copying a pointer member shares the part; only member objects are copied.
8. **Using inheritance for "has-a":** `class Car : public Engine` is wrong; a car is not an engine.
9. **Forgetting to create the part in Java:** an unassigned object field is `null`, so calling a method on it throws `NullPointerException`.

## 7.9 Check Yourself (answers below)
1. A `Building` has `Floor` objects that are created and destroyed with it, and `Tenant` objects who can move to another building. Name each relationship.
2. `struct A { A() { cout << "A"; } ~A() { cout << "a"; } }; struct B { A x; B() { cout << "B"; } ~B() { cout << "b"; } };` What does `int main() { B obj; }` print?
3. A class declares members `X p; Y q;` and its constructor is `Z() : q(), p() {}`. Which member is built first?
4. In UML, which end of the line carries the diamond, and what does a hollow diamond mean?
5. A class `Order` holds `Customer* c;`. Should `~Order()` call `delete c;`? Why or why not?
6. In Python, `class Wallet: pass` and `class Person: def __init__(self, w): self.w = w`. After `w = Wallet(); p1 = Person(w); p2 = Person(w)`, what does `p1.w is p2.w` give?

**Answers:**

1. Building to Floor is composition (filled diamond). Building to Tenant is aggregation (hollow diamond).
2. `ABba` (member A built before B's body; B's destructor body runs before A is destroyed).
3. `p`, because it is declared first. The initializer list order does not matter.
4. The diamond is on the whole's end. Hollow means aggregation: the part can exist without the whole.
5. No. The customer exists independently (aggregation), so `Order` does not own it. Deleting it would destroy an object someone else still uses.
6. `True`, because both persons refer to the same Wallet object.

## 7.10 Quick Revision Box

- Composition/aggregation = **has-a**; inheritance = **is-a**.
- Composition: part is a member object, same lifetime as the whole. Filled diamond.
- Aggregation: whole holds a pointer/reference to an independent part. Hollow diamond.
- Association: a plain "uses" link with a plain line; nobody owns anybody.
- Member objects are **constructed first, destroyed last** (relative to the owner's body).
- Full order: base → members (declaration order) → owner's body; destruction is the exact reverse.
- A part with no default constructor, a `const` member or a reference member must be set in the **initializer list**.
- Copying the whole copies a member object (separate part) but only copies a pointer (shared part).
- In aggregation never `delete` a part you did not create, and do not let the part die first.
- Java/Python: who creates the part decides it; created inside = composition, passed in = aggregation.
- Prefer composition over inheritance for flexibility: delegate, swap parts at run time, avoid class explosion.

---

# 8. Inheritance

## 8.1 The Big Idea

**Inheritance** lets a new class (**derived / child**) **reuse and extend** an existing class (**base / parent**). The child gets the parent's members and can add or change behaviour. It models an **"is-a"** relationship.

Think about a school system. A `Teacher`, a `Student` and a `Staff` member all have a name, a CNIC and a phone number. Without inheritance you would write those three fields (and the functions that use them) three times. With inheritance you write them once in a `Person` class, and each of the three classes says "I am a kind of Person, plus a few extra things".

So inheritance gives you two things:
1. **Reuse:** the child does not repeat code that the parent already has.
2. **Extension:** the child adds new members or changes what an inherited function does.

The test before you use it: say the sentence out loud. "A Dog **is an** Animal" is true, so `Dog` may inherit from `Animal`. "A Car **is an** Engine" is false (a car **has an** engine), so `Car` should *contain* an `Engine` member instead (see *Composition and Aggregation*).

### Analogy: Family traits

A child inherits features from parents (eye colour, surname) and adds their own skills.

> **How to study this chapter:** for every code box, cover the output, write down what you think it prints (or whether it compiles), then check. NSCT questions on inheritance are mostly "what is printed, in what order" and "does this line compile".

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

### Reading the syntax
- `class Dog : public Animal` means "Dog is derived from Animal, using **public** inheritance".
- `Dog(string n) : Animal(n)` is the **initializer list**. It passes `n` up to the `Animal` constructor *before* the `Dog` body runs.
- `name` is `protected` in `Animal`, so `Dog::bark()` may use it. If it were `private`, `bark()` would not compile.
- `d.eat()` works even though `Dog` never wrote `eat()`: it was inherited.

### Why does it work like this?
A `Dog` object is built like a house with floors. The `Animal` part is the ground floor and the `Dog` part is built on top of it. You cannot build the first floor before the ground floor, so the base constructor must finish first. When you knock the house down, you remove the top floor first, so the derived destructor runs first. The `Dog` destructor may still use `name`, which is only safe if the `Animal` part is still standing.

### Worked example: a three-level chain
```cpp
struct A { A() { cout << "A"; } ~A() { cout << "a"; } };
struct B : A { B() { cout << "B"; } ~B() { cout << "b"; } };
struct C : B { C() { cout << "C"; } ~C() { cout << "c"; } };
int main() { C obj; }      // prints ABCcba
```
| Step | What happens | Printed so far |
|------|--------------|----------------|
| 1 | `C obj;` asks for a C, which first needs its B part, which first needs its A part | |
| 2 | `A()` body runs | `A` |
| 3 | `B()` body runs | `AB` |
| 4 | `C()` body runs | `ABC` |
| 5 | end of `main`: `~C()` runs first | `ABCc` |
| 6 | then `~B()` | `ABCcb` |
| 7 | then `~A()` | `ABCcba` |

### Worked example: base, then members, then body
When the derived class also has data members, there is a middle step.
```cpp
struct Wheel   { Wheel()   { cout << "W"; } ~Wheel()   { cout << "w"; } };
struct Vehicle { Vehicle() { cout << "V"; } ~Vehicle() { cout << "v"; } };
struct Bus : Vehicle {
    Wheel w;
    Bus()  { cout << "B"; }
    ~Bus() { cout << "b"; }
};
int main() { Bus b; }      // prints VWBbwv
```
Construction: **base** (V) → **members in declaration order** (W) → **constructor body** (B). Destruction is the exact mirror: body (b) → members (w) → base (v).

## 8.3 Key Facts

- **Constructors, destructors and assignment operators are NOT inherited.** The derived constructor must call the base constructor through the initializer list (otherwise the base **default** constructor is used; if there is none, a compile error).
- A derived class can access **public** and **protected** members of the base, never **private**.
- **Overriding / hiding:** a derived function with the same name **hides all** base overloads of that name. Use `Base::f()` to call the base version, or `using Base::f;` to bring it back.
- A base pointer can point to a derived object (**upcasting**, safe). The reverse needs a cast (**downcasting**, use `dynamic_cast`).
- `class D : Base` (no keyword) means **private** inheritance for `class`, **public** for `struct`.
- Use **public** inheritance for is-a; private/protected inheritance means "implemented in terms of".

The rest of this section works through each fact with an example.

### 8.3.1 Calling the base constructor (or not)
If the derived constructor does not name a base constructor, the compiler quietly calls the base **default** constructor.
```cpp
struct Base {
    Base()      { cout << "B0 "; }
    Base(int n) { cout << "B" << n << " "; }
};
struct Derived : Base {
    Derived(int n) { cout << "D" << n; }    // no initializer list
};
int main() { Derived d(7); }               // prints B0 D7   (not B7 D7)
```
The 7 does **not** travel to `Base(int)` by itself. To pass it on, write `Derived(int n) : Base(n) {}`.

If `Base` has **only** `Base(int)`, then `Base()` does not exist (declaring any constructor stops the compiler from making a default one), and `Derived() { }` is a **compile error**.

Arguments travel **one level at a time**: each class calls only its *direct* base.
```cpp
struct Person   { string name; Person(string n) : name(n) {} };
struct Employee : Person {
    int salary;
    Employee(string n, int s) : Person(n), salary(s) {}
};
struct Manager : Employee {
    int team;
    Manager(string n, int s, int t) : Employee(n, s), team(t) {}
};
Manager m("Sara", 900, 4);   // m.name = "Sara", m.salary = 900, m.team = 4
```

**Modern C++ (C++11):** `using Base::Base;` inside the derived class opts in to the base constructors, so `NamedPoint p(3, 4);` can use `Point(int, int)` directly.

**Trap: the hand-written copy constructor.** If you write `Derived(const Derived& other) { }` with no initializer list, the base part is built with `Base()`, not copied. The correct version is `Derived(const Derived& other) : Base(other) { }`.

**Assignment:** if you do not write `Derived::operator=`, the compiler writes one that first calls `Base::operator=` for the base part and then copies each member.

### 8.3.2 What the derived class can touch
| Base member is... | Inside Derived's member functions | From outside (e.g. `main`) through a Derived object (public inheritance) |
|-------------------|-----------------------------------|---------------------------------------|
| `public` | yes | yes |
| `protected` | yes | **no** |
| `private` | **no** (but it still exists in the object) | no |

**Private members are inherited but not accessible.** They still take memory:
```cpp
class Base    { private: int secret; };
class Derived : public Base { int extra; };
cout << sizeof(Derived);    // 8 on a system with 4-byte int: secret + extra
```

**Protected has one more rule.** Derived code may use a protected member through `this` (or another object of its own class), but **not** through a plain `Base` object:
```cpp
class Base { protected: int secret = 42; };
class Derived : public Base {
public:
    int mine()            { return secret; }        // OK: my own inherited member
    int peek(Base& other) { return other.secret; }  // compile error
};
```
Why? `other` might be an object of some completely different class derived from `Base`. Protected means "for my own family line", not "for anyone who is also a Base".

### 8.3.3 Hiding and calling the base version
A derived function with the same name **hides every base function of that name**, even ones with different parameters. Name lookup stops at the first class where it finds the name.
```cpp
struct Base    { void print(int x)    { cout << "Base " << x; } };
struct Derived : Base { void print(double x) { cout << "Derived " << x; } };
Derived d;
d.print(5);     // prints Derived 5  (Base::print(int) is hidden; 5 becomes 5.0)
```
Hiding can also break a call completely:
```cpp
struct Logger {
    void log()         { cout << "empty"; }
    void log(string m) { cout << m; }
};
struct FileLogger : Logger {
    void log(int code) { cout << "code " << code; }
};
FileLogger f;
f.log();        // compile error: only log(int) is visible
f.Logger::log();   // OK: names the base version directly
```
Fix it for good with a using-declaration:
```cpp
struct FileLogger : Logger {
    using Logger::log;                   // bring back log() and log(string)
    void log(int code) { cout << "[code " << code << "] "; }
};
```
To extend a base function instead of replacing it, call it by its full name:
```cpp
struct Derived : Base {
    void show() { Base::show(); cout << "Derived"; }   // prints Base Derived
};
```
Writing plain `show()` there would call `Derived::show` again forever.

**Data members hide too.** If both classes declare `int x`, a Derived object has **two** ints. `x` inside Derived means `Derived::x`; `Base::x` is the other one.

**Non-virtual calls inside the base stay in the base.** If `Base::greet()` calls a non-virtual `name()`, it always runs `Base::name()`, even for a Derived object. Only a `virtual` function changes this (see *Polymorphism and Virtual Functions*).

### 8.3.4 Upcasting, downcasting and slicing
```cpp
class Shape {};
class Circle : public Shape {};
Circle c;  Shape s;
Shape*  p1 = &c;   // OK: upcasting (every Circle is a Shape)
Shape&  r1 = c;    // OK: upcasting
Circle* p2 = &s;   // compile error: not every Shape is a Circle
Shape   s2 = c;    // compiles, but SLICES: only the Shape part is copied
```
**Slicing:** copying a derived object into a base **object** (not pointer or reference) keeps only the base part. The copy really is a plain `Shape`, so even virtual calls on it run the `Shape` version.

**Downcasting with `dynamic_cast`** checks the real object at run time:
```cpp
struct Employee { virtual ~Employee() {} };    // virtual makes it polymorphic
struct Manager : Employee {};
Employee* e1 = new Manager;
Employee* e2 = new Employee;
dynamic_cast<Manager*>(e1);   // valid pointer: the object really is a Manager
dynamic_cast<Manager*>(e2);   // nullptr: a plain Employee is not a Manager
```
`dynamic_cast` needs the base class to have **at least one virtual function**. On a base with no virtual functions it is a **compile error**.

### 8.3.5 The default access keyword
```cpp
class Base { public: void hello() { cout << "hi"; } };
class  D1 : Base {};    // class  -> private inheritance by default
struct D2 : Base {};    // struct -> public inheritance by default
D1 a; a.hello();        // compile error: hello() is private in D1
D2 b; b.hello();        // prints hi
```
*Tip:* always write the keyword (`public`) so nobody has to remember the default.

## 8.4 Types of Inheritance

| Type | Shape | Example |
| --- | --- | --- |
| **Single** | A → B | `Dog : Animal` |
| **Multilevel** | A → B → C | `Puppy : Dog : Animal` |
| **Multiple** | A, B → C | `class C : public A, public B` |
| **Hierarchical** | A → B, A → C | `Dog` and `Cat` both from `Animal` |
| **Hybrid** | mix of the above | often creates the diamond problem |

### How to tell them apart quickly
Ask two questions about the picture:
1. **Does any class have more than one direct parent?** Yes → multiple (or hybrid if there are also other shapes).
2. **Is there a chain of three or more levels?** Yes → multilevel.

If one parent has several children and neither answer is yes, it is **hierarchical**. One parent, one child: **single**.

### Construction order with multiple bases
Base classes are built in the order they are **listed in the class header**, not the order in the initializer list:
```cpp
struct Engine { Engine() { cout << "E"; } };
struct Radio  { Radio()  { cout << "R"; } };
struct Car : Engine, Radio {
    Car() : Radio(), Engine() { cout << "C"; }   // list order is ignored
};
int main() { Car c; }    // prints ERC
```
Destruction is the reverse: body, then members, then bases from **last listed to first**.
```cpp
struct A { ~A() { cout << "a"; } };
struct B { ~B() { cout << "b"; } };
struct M { ~M() { cout << "m"; } };
struct C : A, B { M m; ~C() { cout << "c"; } };
int main() { C obj; }    // prints cmba
```

### Name clashes between two bases
```cpp
struct Printer { void start() { cout << "printing"; } };
struct Scanner { void start() { cout << "scanning"; } };
struct Copier : Printer, Scanner {};
Copier c;
c.start();            // compile error: ambiguous
c.Printer::start();   // OK: prints printing
```
C++ never picks "the first base". You must say which one you mean.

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

### Analogy: two parents, one family name
Imagine `A` is a family name card. Without `virtual`, each parent hands the child their own card, so the child holds two cards and nobody knows which one to read. With `virtual`, both parents agree to share one card, and the child holds exactly one.

### Worked example: two copies versus one copy
Without `virtual`:
```cpp
struct A { int x = 0; };
struct B : A {};
struct C : A {};
struct D : B, C {};
D d;
d.B::x = 3;
d.C::x = 4;
cout << d.B::x + d.C::x;   // 7  (two separate x's)
```
With `virtual`:
```cpp
struct B : virtual A {};
struct C : virtual A {};
struct D : B, C {};
D d;
d.B::x = 3;
d.C::x = 4;
cout << d.x;               // 4  (one shared x: 3 was overwritten)
```

### Worked example: counting the bytes (4-byte int, no virtual)
```cpp
struct A { int a; };
struct B : A { int b; };
struct C : A { int c; };
struct D : B, C { int d; };
cout << sizeof(D);         // 20
```
| Part of D | ints inside | bytes |
|-----------|-------------|-------|
| B part | `a`, `b` | 8 |
| C part | `a`, `c` | 8 |
| D's own | `d` | 4 |
| **Total** | 5 ints | **20** |

The duplicated `a` is the diamond problem made visible: memory is wasted and the two copies can disagree.

### Worked example: who constructs the shared base?
```cpp
struct A { A(int n = 0) { cout << "A" << n << " "; } };
struct B : virtual A { B() : A(1) { cout << "B "; } };
struct C : virtual A { C() : A(2) { cout << "C "; } };
struct D : B, C { D() { cout << "D"; } };
int main() { D d; }        // prints A0 B C D
```
1. `D` is the most-derived class, so `D` builds the shared `A`. `D()` does not mention `A`, so `A`'s default argument (0) is used: `A0`.
2. `B`'s `A(1)` and `C`'s `A(2)` are **ignored**, because they are not the most-derived class here.
3. Then `B`, `C` and the `D` body run in order.

Two more rules:
- **Virtual bases are constructed first**, before any non-virtual base, wherever they appear in the list. `struct Y : X, virtual V` builds V, then X, then Y.
- **Only bases marked virtual are merged.** If `B` and `C` inherit `A` virtually but `E` inherits it normally, `D : B, C, E` contains **two** `A` sub-objects.

### Where to put the word `virtual`
On the inheritance from the **shared** base (`B : virtual A`, `C : virtual A`), not on the last level (`D : virtual B, virtual C` does not help).

## 8.6 Public, Protected and Private Inheritance

The keyword after the colon decides what happens to the base members' access inside the derived class. Think of it as a **ceiling**: nothing can end up more open than the keyword.

| Base member | `: public Base` | `: protected Base` | `: private Base` |
|-------------|-----------------|--------------------|------------------|
| public | public | protected | private |
| protected | protected | protected | private |
| private | not accessible | not accessible | not accessible |

### Worked example: protected inheritance
```cpp
class Base { public: int value = 5; };
class Mid : protected Base {
public:
    int get() { return value; }   // OK: value is protected in Mid
};
Mid m;
m.get();     // OK, returns 5
m.value;     // compile error: value is protected in Mid
```

### Worked example: private inheritance cannot be undone further down
```cpp
class Base { public: void ping() { cout << "ping"; } };
class Mid  : private Base {};          // ping is now private in Mid
class Leaf : public Mid {
public:
    void run() { ping(); }             // compile error: private in Mid
};
```

### "Implemented in terms of"
Private inheritance lets a class **reuse** another class's code without **claiming** to be one:
```cpp
class Engine { public: void start() { cout << "vroom"; } };
class Car : private Engine {
public:
    void drive() { start(); }          // OK inside Car
};
Car c;
c.drive();           // prints vroom
Engine* e = &c;      // compile error: Engine is an inaccessible base of Car
```
Outside code cannot treat a `Car` as an `Engine`. That is the point: only **public** inheritance advertises is-a. In practice, a private data member (composition) is usually clearer than private inheritance.

## 8.7 Inheritance Design: When (Not) to Use It

| Situation | Good choice | Why |
|-----------|-------------|-----|
| `SavingsAccount` is an `Account` | public inheritance | true is-a, code that uses Account keeps working |
| `Car` has an `Engine` | data member (composition) | has-a, not is-a |
| `Stack` built on a `vector` | private `vector` member | public inheritance would expose `insert`/`erase` and break LIFO |
| Many independent features (discount, imported, gift-wrapped) | compose feature objects | one subclass per combination grows as 2^n |
| Teacher, Student, Staff repeat name/CNIC/phone | common `Person` base | removes duplication |

**The substitution test (Liskov):** anywhere the program expects a base object, a derived object must work without surprises. If a subclass has to throw "not supported" for an inherited function, the hierarchy is wrong. A practical habit: run the base class's tests against every new subclass.

**Keep hierarchies shallow.** Deep chains make every change in the top class risky for all classes below it (the *fragile base class* problem).

## 8.8 How Other Languages Differ

NSCT questions may show Java or Python. The ideas are the same; these differences change answers.

| Point | C++ | Java | Python |
|-------|-----|------|--------|
| Syntax | `class D : public B` | `class D extends B` | `class D(B):` |
| Multiple class inheritance | allowed | **not allowed** (use interfaces) | allowed, ordered by the MRO |
| Calling the parent | `B::f()` | `super.f()` | `super().f()` |
| Parent constructor | initializer list `: B(args)` | `super(args)` first line, else `super()` is inserted | must call `super().__init__()` yourself |
| Blocking overriding | `final` (C++11) | `final` method or class | no keyword |
| Virtual call inside a base constructor | runs the **base** version | runs the **child** version | runs the child version |

### Java: constructor chains with `this(...)`
```java
class Base { Base() { System.out.print("Base "); } }
class Item extends Base {
    Item() { this(1); System.out.print("Item() "); }
    Item(int n) { System.out.print("Item(" + n + ") "); }
}
new Item();     // Base Item(1) Item()
```
Only the constructor that does **not** start with `this(...)` gets the implicit `super()`, so `Base` prints once.

### Java: static and private methods are not overridden
- A `static` method with the same signature **hides** the parent one; the call is chosen from the declared type. `Parent p = new Child(); p.who()` runs `Parent.who()`.
- A `private` method is not inherited, so a child method with the same name is a new method. A parent method that calls its own private method keeps calling the parent version.

### Python: the parent `__init__` is not automatic
```python
class Person:
    def __init__(self):
        self.name = "Ali"
class Student(Person):
    def __init__(self):
        self.roll = 7          # forgot super().__init__()
s = Student()
print(s.roll, s.name)          # AttributeError: name was never created
```
Also, a name starting with two underscores is renamed per class (`self.__pin` in `Account` is stored as `_Account__pin`), so a subclass that reads `self.__pin` gets an AttributeError.

### Python: `super()` follows the MRO, not "my parent"
```python
class A:
    def hi(self): print("A", end=" ")
class B(A):
    def hi(self):
        print("B", end=" ")
        super().hi()
class C(A):
    def hi(self):
        print("C", end=" ")
        super().hi()
class D(B, C):
    def hi(self):
        print("D", end=" ")
        super().hi()
D().hi()      # D B C A
```
The MRO of D is D, B, C, A. Inside B, `super()` means "the class after B in **D's** MRO", which is C.

## 8.9 Common Mistakes to Avoid

1. **Expecting arguments to reach the base by themselves.** `Derived(int n) { }` calls `Base()`, not `Base(n)`. Write `: Base(n)`.
2. **Forgetting the base has no default constructor.** If the base declares only `Base(int)`, every derived constructor must call it.
3. **Thinking private members are not inherited.** They are stored in the object (they count in `sizeof`); they are just not accessible.
4. **Overloading across the class boundary.** A derived `f(double)` hides the base `f(int)`. Add `using Base::f;`.
5. **Forgetting the default keyword.** `class D : B` is private inheritance; `struct D : B` is public.
6. **Writing a copy constructor without `: Base(other)`.** The base part gets default values instead of copies.
7. **Expecting the initializer list order to control construction.** Bases are built in header order, virtual bases first.
8. **Putting `virtual` on the wrong level in a diamond.** It goes on `B : virtual A` and `C : virtual A`.
9. **Slicing by value.** `Base b = derivedObj;` throws away the derived part. Use `Base&` or `Base*`.
10. **Deleting through a base pointer with a non-virtual destructor.** This is undefined behaviour; usually the derived destructor is skipped. Make the base destructor `virtual`.
11. **Using inheritance for has-a.** If the sentence "X is a Y" sounds wrong, use a data member.

## 8.10 Check Yourself (answers below)

1. What does this print? `struct P { P() { cout << "P"; } ~P() { cout << "p"; } }; struct Q : P { Q() { cout << "Q"; } ~Q() { cout << "q"; } }; int main() { Q q; }`
2. `Base` has only `Base(int)`. Does `struct Derived : Base { Derived() {} };` compile?
3. `class D : B {};` and `B` has a public function `f()`. Can `main` call `d.f()`?
4. `Base` has `void f(int)`. `Derived` declares `void f(string)`. Does `d.f(3)` compile? How do you fix it?
5. In a diamond where `B` and `C` inherit `A` normally, how many `A` sub-objects does a `D : B, C` object hold? And with `virtual`?
6. `struct Y : X, virtual V { };` In what order are V, X and Y constructed?

**Answers:**

1. `PQqp` (base first on the way in, derived first on the way out).
2. No. `Derived()` needs `Base()`, which does not exist. Write `Derived() : Base(0) {}`.
3. No. With `class` and no keyword, inheritance is private, so `f()` is private in `D`.
4. No, `Derived::f(string)` hides `Base::f(int)` and 3 is not a string. Add `using Base::f;` in `Derived` (or call `d.Base::f(3)`).
5. Two without `virtual`; one with `virtual` inheritance on `B` and `C`.
6. V, then X, then Y (virtual bases come first).

## 8.11 Quick Revision Box

- Inheritance = **is-a**, reuse + extension. Syntax: `class Derived : public Base`.
- Construction base-first, destruction derived-first.
- Full order: (virtual bases) → bases in header order → members in declaration order → body; destruction is the exact reverse.
- Constructors/destructors/assignment are **not inherited**; pass arguments with `Derived(...) : Base(...)`. With no initializer list, `Base()` is used. C++11 `using Base::Base;` opts in to base constructors.
- `protected` is visible to derived classes; `private` is not (but private members still exist in the object).
- A derived name **hides all** base overloads of that name: use `Base::f()` or `using Base::f;`.
- Upcasting is implicit; downcasting needs `dynamic_cast` (polymorphic base) and gives `nullptr` on failure. Copying into a base object slices.
- `class` defaults to private inheritance, `struct` to public. Private/protected inheritance = "implemented in terms of".
- Diamond problem → `virtual` inheritance; the most-derived class constructs the shared base.
- To be safe with base pointers, make base destructors `virtual` (see *Polymorphism and Virtual Functions*).
- Java: single class inheritance, `super(...)` first, `final` blocks overriding. Python: call `super().__init__()` yourself; `super()` follows the MRO.

---

# 9. Abstract Classes and Interfaces

## 9.1 The Big Idea

An **abstract class** is an **incomplete class** that exists only to be a **base** for other classes. It declares **what** must be done but leaves **how** to the children.

Think of it as a **contract with blanks**. The abstract class writes down the promise ("every shape can tell you its area") and maybe some shared code ("every shape has a name"). Each child class must fill in the blanks before anyone can build an object of it.

There are two levels of "incomplete":

| Kind | What it gives the children | Typical words |
|------|----------------------------|---------------|
| **Abstract class** | A contract **plus** shared data and code | "is-a" (a Circle **is a** Shape) |
| **Interface** (pure abstract class) | **Only** the contract, no data, no code | "can-do" (a Report **can be** printed) |

> **How to study this chapter:** for every code box, first decide "which classes are still abstract?" and "which function will actually run?". Those two questions answer most NSCT items on this topic.

### Analogy: A driving licence "Vehicle" rule

The rule says "every vehicle must be able to move". It does not say how a bicycle or a truck moves. Each real vehicle must supply its own way.

You can own a bicycle or a truck, but nobody can own "a vehicle" that is nothing more specific. In the same way you can create a `Circle` object but never a plain `Shape` object.

### Why does it work like this?

Two problems are solved at once:

1. **Forgetting is caught by the compiler.** If a programmer adds a new shape and forgets to write `area()`, the new class stays abstract and the line that creates an object of it does not compile. The bug is found before the program runs.
2. **Code can be written for the general idea.** A function that takes a `Shape&` works for every shape, including shapes written next year. This is run-time polymorphism (see the polymorphism chapter): the call goes to the real object's function through the virtual table.

An object of the abstract class itself would be dangerous: calling `area()` on it would have no code to run. So C++ simply forbids such objects.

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

### Trace it step by step

| i | s[i] points to | Function that runs | Working | Printed |
|---|----------------|--------------------|---------|---------|
| 0 | a `Rect(3, 4)` | `Rect::area` | 3 x 4 | 12 |
| 1 | a `Circle(2)` | `Circle::area` | 3.14 x 2 x 2 | 12.56 |

The array has type `Shape*`, but each call goes to the **real object's** `area()`. `Shape::area()` itself never runs, which is fine, because it has no body.

### What exactly makes a function pure?

```cpp
virtual void draw() const = 0;      // pure virtual: class becomes abstract
virtual void draw() const {}        // normal virtual with an empty body: class stays concrete
void draw() const = 0;              // ERROR: = 0 is only allowed on a virtual function
virtual void draw() const = nullptr;// ERROR: the pure-specifier must be exactly = 0
```

`= 0` does **not** mean "returns 0" and does not set anything to zero. It is just the special syntax that says "no implementation here; children must provide one".

### Worked example: is it still abstract?

```cpp
class Shape {
public:
    virtual double area() const = 0;
    virtual double perimeter() const = 0;
    virtual ~Shape() {}
};
class Box : public Shape {
    double s = 2;
public:
    double area() const override { return s * s; }
};
Box b;      // ERROR: Box is still abstract
```

Count the pure functions that `Box` inherits: `area` and `perimeter` (2). `Box` overrides 1 of them, so 1 is still pure. One pure function is enough to make a class abstract, so `Box b;` does not compile. It does not matter that nobody calls `perimeter()`: the check happens when the object is declared.

## 9.3 Rules

- You **cannot create objects** of an abstract class, but you **can** have **pointers and references** to it (that is how polymorphism works).
- A derived class must **override every** pure virtual function, otherwise it **is also abstract**.
- An abstract class **can** have constructors, data members, normal functions and even a body for a pure virtual function (defined outside the class).
- A **pure virtual destructor** `virtual ~A() = 0;` is allowed but **must also have a body** (`A::~A() {}`) because it is always called.
- Abstract classes are used with **virtual functions**, so run-time polymorphism applies.

### Rule 1 in code: what compiles and what does not

```cpp
Circle c(2.0);
Shape s;                 // ERROR: object of an abstract class
Shape* p = &c;           // OK: pointer to an existing Circle
Shape& r = c;            // OK: reference to an existing Circle
Shape* list[3];          // OK: three pointers, no Shape objects
void show(Shape s);      // ERROR: a by-value parameter would be a Shape object
void show(const Shape& s); // OK: by reference
vector<Shape> v(3);      // ERROR: would build three Shape objects
vector<unique_ptr<Shape>> v2; // OK: smart pointers to any concrete shape
```

**Why?** Anything that would **build** a `Shape` object (a variable, a by-value parameter, an array or vector of `Shape`) is refused. Anything that only **refers** to an existing object (pointer, reference, smart pointer) is fine.

### Rule 2 in code: abstractness passes down until every blank is filled

```cpp
class A { public: virtual void f() = 0; virtual ~A() {} };
class B : public A { public: void f() override {} virtual void g() = 0; };
class C : public B { public: void g() override {} };
```

| Class | Pure functions still open | Abstract? |
|-------|---------------------------|-----------|
| A | f | yes |
| B | g (f is done, but g is new) | yes |
| C | none (f from B, g from C) | **no**, concrete |

A class may derive from an abstract class (B from A, C from B). Only **creating objects** of an abstract class is forbidden.

### Rule 3 in code: an abstract class can have a constructor, data and normal functions

```cpp
class Shape {
protected:
    string name;
public:
    Shape(string n) : name(n) {}                       // constructor
    virtual double area() const = 0;
    void show() const { cout << name << " " << area(); } // normal function
    virtual ~Shape() {}
};
class Circle : public Shape {
    double r;
public:
    Circle(double r) : Shape("Circle"), r(r) {}       // calls the base constructor
    double area() const override { return 3.14 * r * r; }
};
Circle c(1);
c.show();       // Circle 3.14
```

Trace: building `c` runs `Shape("Circle")` first (name = "Circle"), then sets r = 1. `show()` is Shape's normal function, but inside it `area()` is virtual, so `Circle::area` runs: 3.14 x 1 x 1 = 3.14.

**Why allow a constructor if no Shape objects exist?** Because every Circle **contains** a Shape part, and that part's data (here `name`) must be set up. The constructor runs once for every derived object.

### Rule 3 again: a body for a pure virtual function

```cpp
class Base {
public:
    virtual void greet() const = 0;     // still pure, Base is still abstract
    virtual ~Base() {}
};
void Base::greet() const { cout << "Hello"; }     // body written outside

class Kid : public Base {
public:
    void greet() const override { Base::greet(); cout << " from Kid"; }
};
Kid k;
k.greet();      // Hello from Kid
```

Use this when every child should run some common default steps but must still **decide** to do so. The body is reached only with a qualified call such as `Base::greet()`.

### Rule 4 in code: the pure virtual destructor

```cpp
class IFoo {
public:
    virtual void run() = 0;
    virtual ~IFoo() = 0;             // pure virtual destructor
};
IFoo::~IFoo() { cout << "~IFoo"; }   // body is REQUIRED

class Foo : public IFoo {
public:
    void run() override { cout << "run "; }
    ~Foo() { cout << "~Foo "; }
};
IFoo* p = new Foo;
p->run();
delete p;          // run ~Foo ~IFoo
```

| Step | What happens | Printed |
|------|--------------|---------|
| `p->run()` | virtual call goes to `Foo::run` | `run ` |
| `delete p` | destructor is virtual, so it starts at `Foo` | `~Foo ` |
| (automatic) | after a derived destructor the base destructor always runs | `~IFoo` |

Because the base destructor is **always** called, it must have a body; without one the program fails to link.

### Rule 5: constructors and virtual calls (a classic trap)

Inside a **base-class constructor** the derived part does not exist yet, so in C++ a virtual call there uses the **base's own** version:

```cpp
class Base {
public:
    Base() { cout << name() << " "; }
    virtual string name() const { return "Base"; }
    virtual double area() const = 0;
    virtual ~Base() {}
};
class Derived : public Base {
public:
    string name() const override { return "Derived"; }
    double area() const override { return 1; }
};
Derived d;          // prints Base
cout << d.name();   // prints Derived
```

Never call a **pure** virtual function from a constructor or destructor: there is no version to run, and the behaviour is undefined.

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

### Using an object through each interface

```cpp
Report r;
Printable& p = r;      // r seen as "something printable"
Saveable&  s = r;      // r seen as "something saveable"
p.print();             // Printing
s.save();              // Saving
```

A function written for `Printable&` does not care whether it receives a `Report`, an `Invoice` or a `Photo`. It only needs the `print()` promise.

### Why is multiple inheritance safe for interfaces?

The usual danger of multiple inheritance is **duplicated or clashing data**. See what happens if two "interfaces" carry a data member:

```cpp
class Printable { public: int id = 1; virtual void print() const = 0; virtual ~Printable() {} };
class Saveable  { public: int id = 2; virtual void save()  const = 0; virtual ~Saveable()  {} };
class Report : public Printable, public Saveable { /* overrides print and save */ };
Report r;
cout << r.id;          // ERROR: request for member 'id' is ambiguous
```

With no data in the bases there is nothing to clash, which is why real interfaces hold no data.

### Why does an interface need a virtual destructor?

```cpp
Printable* p = new Report;
delete p;    // needs virtual ~Printable() so that ~Report() runs first
```

If `~Printable()` were not virtual, deleting through the interface pointer would be undefined behaviour; in practice the `Report` part is usually not cleaned up (an open file stays open, memory leaks).

### Finding out whether an object supports another interface

```cpp
Printable* items[2] = { new Report, new Memo };   // Memo is Printable only
for (Printable* p : items) {
    p->print();
    if (Saveable* s = dynamic_cast<Saveable*>(p)) s->save();   // only Report passes
}
```

`dynamic_cast` checks the real object at run time and gives `nullptr` when it does not implement the interface.

### Analogy: plugs and sockets

A wall socket is an interface: it only promises "two pins, 230 V". A kettle, a phone charger and a lamp all fit it, even though they have nothing else in common. A device can also fit several sockets (a laptop has a power plug and a USB plug), just as a class can implement several interfaces.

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

### Worked example: choosing between them

Scenario: a game has Goblin, Dragon and Robot enemies. All of them have `health` and the same `takeDamage()` code, but each attacks differently. Enemies **and** unrelated classes such as `Settings` must be saved to a file.

| Question | Answer | Tool |
|----------|--------|------|
| Do the classes share data or code? | Yes: health, takeDamage() | abstract class `Enemy` |
| Is one behaviour different in each class? | Yes: attack() | pure virtual `attack()` in Enemy |
| Is a capability shared by unrelated classes? | Yes: saving (Settings is not an Enemy) | interface `Saveable` |
| Does a class already have a base class? | Goblin derives from Enemy | it can still implement Saveable |

```cpp
class Saveable { public: virtual void save() const = 0; virtual ~Saveable() {} };
class Enemy {
protected:
    int health = 100;
public:
    void takeDamage(int d) { health -= d; }     // shared code
    virtual void attack() const = 0;            // each enemy decides
    virtual ~Enemy() {}
};
class Goblin : public Enemy, public Saveable {
public:
    void attack() const override { cout << "stab"; }
    void save() const override { cout << "goblin saved"; }
};
class Settings : public Saveable {
public:
    void save() const override { cout << "settings saved"; }
};
```

**Rule of thumb:** shared code or data, one family → abstract class. A capability that cuts across unrelated families, or classes that already have a parent → interface.

## 9.6 More Worked Examples

### Worked example 1: payroll through an abstract base

```cpp
class Employee {
protected:
    double base;
public:
    Employee(double b) : base(b) {}
    virtual double pay() const = 0;
    virtual ~Employee() {}
};
class Manager : public Employee {
public:
    Manager(double b) : Employee(b) {}
    double pay() const override { return base + 0.2 * base; }
};
class Intern : public Employee {
public:
    Intern(double b) : Employee(b) {}
    double pay() const override { return base / 2; }
};
vector<Employee*> staff = { new Manager(100000), new Intern(40000), new Manager(50000) };
double total = 0;
for (Employee* e : staff) total += e->pay();
cout << total;     // 200000
```

| Object | pay() that runs | Working | total after |
|--------|-----------------|---------|-------------|
| Manager(100000) | Manager::pay | 100000 + 20000 = 120000 | 120000 |
| Intern(40000) | Intern::pay | 40000 / 2 = 20000 | 140000 |
| Manager(50000) | Manager::pay | 50000 + 10000 = 60000 | 200000 |

Adding a `Contractor` class later needs **no change** to the loop.

### Worked example 2: counting what a class still has to write

```cpp
class Animal {
public:
    virtual void eat() = 0;
    virtual void sleep() = 0;
    virtual void speak() = 0;
    virtual ~Animal() {}
};
class Pet : public Animal {
public:
    void sleep() override {}
    virtual void play() = 0;
};
class Dog : public Pet { /* ? */ };
```

| Step | Open pure functions |
|------|---------------------|
| Animal declares eat, sleep, speak | eat, sleep, speak (3) |
| Pet overrides sleep | eat, speak (2) |
| Pet adds play | eat, speak, play (3) |

So `Dog` must override **3** functions (eat, speak, play) to become concrete.

### Worked example 3: the signature must match exactly

```cpp
class Shape { public: virtual double area() const = 0; virtual ~Shape() {} };
class Rect : public Shape {
    double w = 2, h = 3;
public:
    double area() { return w * h; }      // missing const!
};
Rect r;      // ERROR: Rect is abstract
```

`double area()` and `double area() const` are **different** functions. Rect's version does not override, so the pure one is still open. Writing `override` turns this into a clear error on the right line:

```cpp
double area() override { return w * h; }   // ERROR here: marked override, but does not override
```

The same help applies to spelling mistakes such as `aera()`. **Always write `override`.**

### Worked example 4: virtual and non-virtual functions in one abstract class

```cpp
class Shape {
public:
    string describe() const { return "shape:" + to_string(sides()); }   // NOT virtual
    virtual int sides() const = 0;                                      // virtual
    virtual ~Shape() {}
};
class Tri : public Shape {
public:
    string describe() const { return "tri"; }
    int sides() const override { return 3; }
};
Tri t;
Shape& s = t;
cout << s.describe() << " " << t.describe();    // shape:3 tri
```

- `s.describe()`: describe is **not** virtual, so the reference type (Shape) decides: `Shape::describe`.
- Inside it, `sides()` **is** virtual, so the object decides: `Tri::sides` gives 3.
- `t.describe()`: the type is Tri, so `Tri::describe` gives "tri".

### Worked example 5: a fixed algorithm with one abstract step

```cpp
class Task {
public:
    void run() const { cout << "start-"; work(); cout << "-end"; }   // fixed steps
    virtual ~Task() {}
private:
    virtual void work() const = 0;                                   // the blank
};
class Backup : public Task {
private:
    void work() const override { cout << "copy"; }
};
Backup b;
b.run();      // start-copy-end
```

The base class fixes the order (start, work, end) and children fill only the middle step. A child may override a private virtual function; access does not stop overriding.

### Worked example 6: a default body versus a pure function

```cpp
class Plugin {
public:
    virtual string name() const = 0;           // every plugin MUST say its name
    virtual int version() const { return 1; }  // default, may be replaced
    virtual ~Plugin() {}
};
```

`Zip` that writes only `name()` gets version 1; `Pdf` that also overrides `version()` to return 3 gets 3. Use `= 0` when there is no sensible default; use a normal virtual function with a body when there is one.

## 9.7 How Other Languages Differ

NSCT items may show Java or Python. The idea is the same; these are the differences that change answers.

**Java** (labelled Java):

```java
abstract class Shape {                 // keyword abstract on the class
    abstract double area();            // no body allowed, ends with ;
    String describe() { return "area " + area(); }
}
interface Printable { void print(); }  // keyword interface, methods are public abstract
interface Saveable  { void save(); }
class Report implements Printable, Saveable {      // implements, comma-separated
    public void print() { System.out.println("Printing"); }
    public void save()  { System.out.println("Saving"); }
}
```

**Python** (labelled Python):

```python
from abc import ABC, abstractmethod

class Shape(ABC):                  # must inherit ABC for the check to work
    @abstractmethod
    def area(self): ...

class Sq(Shape):
    def __init__(self, s): self.s = s
    def area(self): return self.s * self.s

print(Sq(3).area())                # 9
Shape()                            # TypeError at run time
```

| Point | C++ | Java | Python |
|-------|-----|------|--------|
| Mark a class abstract | at least one `= 0` function | `abstract class` (may even have no abstract methods) | inherit `ABC` and use `@abstractmethod` |
| Interface keyword | none (pure abstract class) | `interface`, used with `implements` | none (ABC or duck typing) |
| When the "no objects" rule is checked | compile time | compile time | run time (`TypeError` when the object is created) |
| Abstract method with a body | allowed (defined outside the class) | **not allowed** | allowed, reachable via `super()` |
| Fields in an interface | none by convention | only constants (`public static final`) | not applicable |
| Implementing several interfaces | multiple inheritance | `implements A, B` | multiple inheritance |
| Virtual call from base constructor | runs the **base** version | runs the **subclass** version (fields not yet set, e.g. 0) | runs the subclass version |

Extra Java facts that appear in questions:
- `abstract final class` is illegal (final forbids the subclasses an abstract class needs). `private`, `static` and `final` abstract methods are illegal for the same reason.
- `new Shape() { double area() { return 5; } }` is legal: it creates an **anonymous subclass**, not a Shape.
- Since Java 8 interfaces may have `default` methods (with a body) and `static` methods. Static interface methods are **not inherited**: call `MathUtil.twice(4)`, not `Calc.twice(4)`.
- If a superclass method and an interface default method have the same signature, the **class wins**.

Extra Python fact: `@abstractmethod` on a class that does **not** inherit from `ABC` has no effect; objects can be created.

## 9.8 Common Mistakes to Avoid

1. **Thinking `= 0` means "returns zero".** It only marks the function as pure (no implementation here).
2. **Forgetting one pure function.** Overriding three of four pure functions still leaves the class abstract; the error appears where you create the object.
3. **Signature mismatch.** A missing `const`, a different parameter type or a spelling mistake creates a new function instead of overriding. Write `override` so the compiler catches it.
4. **Passing an abstract class by value.** `void f(Shape s)` does not compile; use `const Shape&` or a pointer.
5. **Making a `vector<Shape>` or `Shape arr[3]`.** Store pointers (`unique_ptr<Shape>`) instead.
6. **No virtual destructor in a base or interface.** Deleting a derived object through a base pointer is then undefined behaviour.
7. **Declaring a pure virtual destructor without a body.** The program does not link; write `A::~A() {}`.
8. **Believing abstract classes cannot have constructors or data.** They can; the constructor runs for every derived object.
9. **Putting data members in an "interface".** With multiple inheritance this causes ambiguous names; keep interfaces data-free.
10. **Mixing Java and C++ rules.** Java abstract methods cannot have a body and Java uses `implements`; C++ pure virtual functions may have a body and C++ uses ordinary `: public` inheritance.
11. **Calling a pure virtual function from a constructor.** There is no version to run yet; the behaviour is undefined.

## 9.9 Check Yourself (answers below)

1. A class has one pure virtual function, two normal functions and three data members. Is it abstract? Is it an interface?
2. `Shape` is abstract. Which of these compile: `Shape s;`, `Shape* p;`, `Shape& r = circle;`, `void f(Shape s);`?
3. `Animal` has pure `eat()` and `speak()`. `Pet : Animal` overrides `eat()` and adds pure `play()`. How many functions must `Dog : Pet` override to be concrete?
4. Why must a pure virtual destructor still have a body?
5. What does this print, and why? `Derived d;` where `Base()` prints `name()`, `Base::name()` returns "Base" and `Derived::name()` returns "Derived".
6. Give one reason to choose an interface instead of an abstract class.

**Answers:**

1. It is abstract (one pure virtual function is enough). It is not an interface, because an interface has only pure virtual functions and no data.
2. `Shape* p;` and `Shape& r = circle;` compile. `Shape s;` and `void f(Shape s);` do not, because both would create a Shape object.
3. Two: speak() (still open from Animal) and play() (new in Pet).
4. Because after every derived destructor the base destructor is always called, so there must be code to run; without a body the program fails to link.
5. It prints Base. During the base constructor the Derived part does not exist yet, so the virtual call uses Base's version.
6. The implementing classes are unrelated or already have a base class, and they only need to share a capability (a contract), not code or data.

## 9.10 Quick Revision Box

- Pure virtual: `virtual void f() = 0;` → class becomes **abstract**.
- **No objects** of abstract classes; pointers/references are fine.
- Derived classes must override **all** pure virtuals, or stay abstract.
- Interface = all pure virtual, no data; a class can implement many.
- Pure virtual destructor needs a **body**.
- Abstract classes **may** have constructors, data members, normal functions, static members and a body for a pure virtual function (defined outside the class).
- Anything that would build a Shape object fails: `Shape s;`, by-value `Shape` parameters, `vector<Shape>`, `Shape arr[3]`. Use `Shape&`, `Shape*` or `unique_ptr<Shape>`.
- Overrides must match the signature exactly (including `const`); always write `override`.
- Give every base class and interface a **virtual destructor**.
- In a C++ base constructor, virtual calls use the **base** version.
- Abstract class = "is-a" + shared code; interface = "can-do" contract.
- Java: `abstract class`, `interface`, `implements A, B`; abstract methods have no body; interface fields are constants; static interface methods are not inherited; class methods beat default methods.
- Python: inherit `ABC` + `@abstractmethod`; the check happens when the object is created (`TypeError`).

---

# 10. Templates and Generics

## 10.1 The Big Idea

A **template** is a **blueprint for code** that works with **any data type**. You write the logic **once**, and the compiler generates a separate version for each type you use. This is **generic programming**.

Think about a function that returns the larger of two values. Without templates you would write `maxInt`, `maxDouble`, `maxChar`, `maxString`... and every copy would have the same body. If you find a bug, you must fix it in every copy. A template lets you write the body once and say "T stands for whatever type the caller uses".

### Analogy: A cookie cutter

One cutter shape (the template) can be pressed into chocolate, dough or cheese (the types). The shape stays the same; the material changes.

### Why not just use `void*` or one big overloaded set?
| Approach | Problem |
| --- | --- |
| Copy the function for every type (overloading) | Same code many times; a bug must be fixed in every copy |
| Store everything as `void*` and cast back | The compiler cannot check types; a wrong cast is found only when the program misbehaves |
| **Template** | One source, the compiler checks every type, and each version is as fast as hand-written code |

> **How to study this chapter:** for each code box, cover the output, work out which type `T` becomes for every call, then trace. Almost every exam question on templates is "what is T here, and what does the code do with that T?"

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

### Why does it work like this?
A template is **not a function yet**. It is a recipe. When the compiler meets the call `maxOf(3, 7)`, it:
1. Looks at the arguments: both are `int`.
2. Decides `T = int` (this step is called **template argument deduction**).
3. Copies the body with every `T` replaced by `int`, producing a real function `int maxOf(int a, int b)`.
4. Compiles that function like any normal function and calls it directly.

All of this happens at **compile time**. At run time there is nothing "generic" left, only ordinary functions.

### Worked example: deducing T call by call
```cpp
template <typename T>
T maxOf(T a, T b) { return (a > b) ? a : b; }

maxOf(3, 7);              // T = int
maxOf(2.5, 1.5);          // T = double
maxOf<char>('a', 'z');    // T = char (written explicitly)
maxOf<double>(3, 2.5);    // T = double, 3 converted to 3.0, returns 3.0 (prints 3)
maxOf<int>(3.9, 2);       // T = int, 3.9 truncated to 3, returns 3
// maxOf(3, 2.5);         // ERROR: T = int from 3 but T = double from 2.5
```
| Call | Argument types | T | Function used | Result |
| --- | --- | --- | --- | --- |
| `maxOf(3, 7)` | int, int | int | `maxOf<int>` | 7 |
| `maxOf(2.5, 1.5)` | double, double | double | `maxOf<double>` | 2.5 |
| `maxOf<char>('a','z')` | written | char | `maxOf<char>` | z |
| `maxOf<double>(3, 2.5)` | written | double | `maxOf<double>` (reused) | 3.0 |
| `maxOf<int>(3.9, 2)` | written | int | `maxOf<int>` (reused) | 3 |
| `maxOf(3, 2.5)` | int, double | conflict | none | compile error |

Notice: five working calls but only **three** instantiations (`int`, `double`, `char`). One copy is made **per distinct type**, not per call.

### Worked example: the same body, different behaviour
```cpp
template <typename T>
T half(T x) { return x / 2; }

cout << half(7) << " " << half(7.0) << " " << half(-7);   // 3 3.5 -3
```
1. `half(7)`: T = int, so `x / 2` is **integer division**: 3.
2. `half(7.0)`: T = double, so it is real division: 3.5.
3. `half(-7)`: T = int, integer division truncates toward zero: -3.

The template does not change the rules of C++; it just runs the normal rules for whatever type T turns out to be.

### Two type parameters, and why the return type matters
```cpp
template <typename T, typename U>
T add(T a, U b) { return a + b; }

cout << add(1, 2.5) << " " << add(2.5, 1);   // 3 3.5
```
| Call | T | U | a + b | Returned as T |
| --- | --- | --- | --- | --- |
| `add(1, 2.5)` | int | double | 3.5 | 3 (truncated to int) |
| `add(2.5, 1)` | double | int | 3.5 | 3.5 |

### Parameters are still passed by value unless you say `&`
```cpp
template <typename T> void setV(T x)  { x = 10; }   // changes a copy
template <typename T> void setR(T& x) { x = 10; }   // changes the caller's variable

int a = 5, b = 5;
setV(a); setR(b);
cout << a << " " << b;   // 5 10
```
This is why a correct swap template must be `void mySwap(T& a, T& b)`. With `T a, T b` it swaps two copies and the caller sees no change.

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

### Trace: the Stack<int> above
| Step | Call | top after | data[0..top] | Returned |
| --- | --- | --- | --- | --- |
| 1 | `push(1)` | 0 | 1 | |
| 2 | `push(2)` | 1 | 1 2 | |
| 3 | `push(3)` | 2 | 1 2 3 | |
| 4 | `pop()` | 1 | 1 2 | 3 |
| 5 | `pop()` | 0 | 1 | 2 |

So `cout` prints `3` and then `2`: `32`.

### Why must you write `Stack<int>`?
For a function template the compiler can look at the arguments to deduce T. For `Stack<int> s;` there are no arguments to look at, so you must name the type. (Since **C++17**, if the constructor takes a T, the compiler can deduce it: `Box b(2.5);` becomes `Box<double>`. This is called class template argument deduction. `Stack s;` still fails, because there is nothing to deduce from.)

### Why repeat the header outside the class?
`Stack` on its own is not a class; it is a template. The real classes are `Stack<int>`, `Stack<string>` and so on. So outside the class you must say "for every T" (`template <typename T>`) and name the class as `Stack<T>`:

| Written outside the class | Compiles? | Why |
| --- | --- | --- |
| `template <typename T> void Stack<T>::push(T x) {...}` | Yes | header repeated, full class name |
| `void Stack<T>::push(T x) {...}` | No | T is unknown here |
| `template <typename T> void Stack::push(T x) {...}` | No | `Stack` alone is not a class |
| `template <typename T> void Stack<T>::push<T>(T x) {...}` | No | `push` is not itself a template |

### Every instantiation is a separate class
`Stack<int>` and `Stack<string>` share source code but nothing else. They are as different as `Car` and `Student`. One surprising result: **each instantiation has its own static members**.

```cpp
template <typename T>
struct Counter {
    static int n;
    Counter() { n++; }
};
template <typename T> int Counter<T>::n = 0;

Counter<int> a, b;
Counter<double> c;
cout << Counter<int>::n << " " << Counter<double>::n;   // 2 1
```
The same is true of a `static` local variable inside a function template: `calls<int>()` and `calls<double>()` each keep their own counter.

### Worked example: a generic Pair
The STL already has one (`std::pair`), but writing it shows how two type parameters work in a class:
```cpp
template <typename K, typename V>
struct Pair {
    K first;
    V second;
};

Pair<string, int> p = {"Ali", 21};
p.second += 1;
cout << p.first << " " << p.second;   // Ali 22
```

## 10.4 Non-type Parameters and Specialization

- **Non-type parameter:** a constant value as a parameter, e.g. `template <typename T, int N> class Array { T a[N]; };` used as `Array<int, 10> x;`.
- **Full specialization:** a special version for one specific type, e.g. `template <> class Stack<bool> { /* packed bits */ };`.
- **Overloading vs templates:** if a normal function and a template both match exactly, the **normal function is preferred**.

### Non-type parameters: worked example
```cpp
template <typename T, int N>
struct Array {
    T a[N];
    int size() const { return N; }
};

Array<double, 4> x;
cout << x.size() << " " << sizeof(Array<char, 3>);   // 4 3
```
- `N` must be known at compile time (a literal or a `const` value), because it becomes part of the type. `Array<int, 10>` and `Array<int, 20>` are **different types**.
- `x.size()` returns `N` = 4 (elements, not bytes).
- `Array<char, 3>` holds `char a[3]`, which is 3 bytes.

Function templates can have non-type parameters too:
```cpp
template <int N>
int times(int x) { return x * N; }
cout << times<3>(5);   // 15
```

**Default template arguments** work like default function arguments:
```cpp
template <typename T = int, int N = 3>
struct Buf { T a[N]; int size() const { return N; } };

Buf<> x;          // T = int,    N = 3
Buf<double> y;    // T = double, N = 3
Buf<char, 8> z;   // T = char,   N = 8
```

### Specialization: worked example
```cpp
template <typename T> string kind(T)               { return "T"; }
template <>           string kind<double>(double)  { return "double"; }

cout << kind(1) << " " << kind(1.0) << " " << kind(1.0f);   // T double T
```
| Call | Deduced T | Version used |
| --- | --- | --- |
| `kind(1)` | int | general |
| `kind(1.0)` | double | specialization |
| `kind(1.0f)` | float | general (float is **not** double) |

A specialization is used only for the **exact** type it names. There is no "close enough".

**A real example from the STL:** `std::vector<bool>` is a specialization that stores each value as one bit to save memory. Because a single bit has no address, `bool* p = &flags[0];` does not compile for a `vector<bool>`.

**Partial specialization** (for class templates) covers a whole family of types, such as "any pointer":
```cpp
template <typename T> struct IsPtr     { static const bool v = false; };
template <typename T> struct IsPtr<T*> { static const bool v = true;  };
// IsPtr<int>::v is 0, IsPtr<int*>::v is 1, IsPtr<char**>::v is 1 (T = char*)
```

### Overloading vs templates: the tie-break rule
```cpp
void show(int) { cout << "normal "; }

template <typename T>
void show(T) { cout << "template "; }

show(5);     // normal    (both exact; the normal function wins the tie)
show(5.0);   // template  (T = double is exact; show(int) needs a conversion)
show('c');   // template  (T = char is exact; show(int) needs a promotion)
show<>(5);   // template  (the empty <> forces the template)
```
Think of it as a contest: the **best match wins**. Only when the match is equally good does the normal function get priority.

### Templates that compute at compile time
Because instantiation happens in the compiler, a template can even do arithmetic before the program runs:
```cpp
template <int N> struct Fact { static const int v = N * Fact<N - 1>::v; };
template <>      struct Fact<0> { static const int v = 1; };   // the base case
cout << Fact<5>::v;   // 120, computed by the compiler
```
`Fact<5>` needs `Fact<4>`, ... down to `Fact<0>`, which the specialization stops. 1 x 1 x 2 x 3 x 4 x 5 = 120.

## 10.5 Key Facts

| Fact | Detail |
| --- | --- |
| Resolved at | **Compile time** (static polymorphism) |
| Placement | Template definitions normally go in **header files** (the compiler needs the full body to instantiate) |
| Drawback | **Code bloat** (a copy per type) and long error messages |
| Requirement on `T` | It must support the operations used (`>` for `maxOf`); otherwise a compile error |
| STL | `vector<T>`, `list<T>`, `map<K,V>`, `stack<T>`, `sort()` are all templates |
| **Java generics** | Use **type erasure** (one compiled class, no primitives such as `List<int>`). C++ templates create a **separate** class per type. |

### Why must templates live in headers? (a scenario)
Suppose `stack.h` declares `template <typename T> class Stack` with `push` only declared, `stack.cpp` holds the body of `push`, and `main.cpp` uses `Stack<int>`.
1. Compiling `stack.cpp`: the body is only a recipe. Nobody in that file uses `Stack<int>`, so `Stack<int>::push` is **never generated**.
2. Compiling `main.cpp`: it sees the declaration only, so it trusts that `Stack<int>::push` exists somewhere.
3. Linking: no object file contains `Stack<int>::push`, so the linker reports **undefined reference to `Stack<int>::push(int)`**.

Putting the full template in the header means every file that uses `Stack<int>` can generate it.

### "T must support the operations used"
A template body is checked for a type **only when it is instantiated with that type**.
- `std::sort` compares with `<`. Sorting a `vector<Point>` where `Point` has no `operator<` is a compile error. Fix: define `operator<` or pass a comparator as the third argument.
- If a template is never called with `string`, it does not matter that `string` lacks `/`; `half<string>` is simply never generated.

### Templates vs virtual functions
| | Templates | Virtual functions |
| --- | --- | --- |
| Kind of polymorphism | Static (compile time) | Dynamic (run time) |
| Choice of version | Compiler, per type | vtable lookup, per object |
| Mixed types in one container | No (`vector<T>` holds one T) | Yes (`vector<Shape*>`) |
| Run-time cost | None | One indirect call |
| Use when | Same logic for many types known at compile time | Type is known only at run time |

### How other languages do generics (labelled examples)
**Java** (type erasure):
```java
List<String> a = new ArrayList<>();
List<Integer> b = new ArrayList<>();
System.out.println(a.getClass() == b.getClass());   // true: both are just ArrayList
```
- Only **one** class exists after compilation, so a `static` field in a generic class is **shared** by `Counter<String>` and `Counter<Integer>` (in C++ each `Counter<T>` has its own).
- Primitives are not allowed: write `List<Integer>`, not `List<int>`. Watch out: `xs.remove(1)` on a `List<Integer>` removes **index 1**, not the value 1.
- Bounds: `<T extends Number>` lets you call `doubleValue()` on T. Wildcards: `List<? extends Number>` is for reading, `List<? super Integer>` is for adding Integers.

**Python** (duck typing): there are no templates. Any function works with any value that supports the operations it uses. Type hints such as `list[int]` are **not checked** when the program runs, so mistakes appear as a `TypeError` at run time instead of a compile error.
```python
def add(a, b):
    return a + b
print(add(1, 2), add("a", "b"), add([1], [2]))   # 3 ab [1, 2]
```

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

### Analogy: three jobs, three parts
A library has **shelves** (containers), a **librarian who walks along the shelves** (iterators) and **tasks** such as "find this book" or "sort by title" (algorithms). The task does not care what kind of shelf it is, as long as the librarian can walk along it. That is why one `std::find` works on a `vector`, a `list` and a `deque`.

### Worked examples: what each container does with the same input
Input pushed in this order: `4, 9, 2, 7`.

| Container | Operation | Result |
| --- | --- | --- |
| `stack<int>` | `top()` | 7 (last in, first out) |
| `queue<int>` | `front()` | 4 (first in, first out) |
| `priority_queue<int>` | `top()`, `pop()`, `top()` | 9, then 7 (max heap) |
| `priority_queue<int, vector<int>, greater<int>>` | `top()`, `pop()`, `top()` | 2, then 4 (min heap) |
| `set<int>` | iterate | 2 4 7 9 (sorted) |
| `vector<int>` | iterate | 4 9 2 7 (insertion order) |

**set removes duplicates and sorts:**
```cpp
set<int> s = {5, 1, 5, 3, 1};
cout << s.size() << ":";
for (int x : s) cout << " " << x;      // 3: 1 3 5
bool a = s.insert(5).second;           // false (0): 5 is already there
bool b = s.insert(7).second;           // true  (1): 7 is new, size is now 4
```

**map keeps keys sorted, and `operator[]` inserts missing keys:**
```cpp
map<string, int> marks = {{"Ali", 82}, {"Sara", 90}};
marks["Ali"] = 70;        // update: keys are unique
marks["Zain"];            // just reading still inserts Zain -> 0
int total = 0;
for (const auto& [name, m] : marks) total += m;
cout << marks.size() << " " << total;   // 3 160
```
| Step | Map contents (sorted by key) |
| --- | --- |
| start | Ali 82, Sara 90 |
| `marks["Ali"] = 70` | Ali 70, Sara 90 |
| `marks["Zain"]` | Ali 70, Sara 90, Zain 0 |

Use `find()` or `count()` to look up a key without inserting it, or `at()`, which throws `out_of_range` for a missing key.

**vector sizes and algorithms:**
```cpp
vector<int> v(3);          // three elements, all 0
v.push_back(5);            // size 4, v[3] is 5
vector<int> w = {3, 7, 3, 1, 7, 7};
cout << count(w.begin(), w.end(), 3);              // 2
cout << *max_element(w.begin(), w.end());          // 7 (the * turns the iterator into a value)
auto it = find(w.begin(), w.end(), 5);             // not found: it == w.end()
cout << find(w.begin(), w.end(), 1) - w.begin();   // 3, the index of 1
```

### Why are some operations O(log n) and others O(n)?
- **Inserting at the front of a vector** shifts every element. Inserting 1,000 numbers one by one at the front moves 0 + 1 + ... + 999 = 999 x 1000 / 2 = **499,500** elements. A `deque` does each `push_front` in O(1) with no shifting.
- **Searching a map** of 1,000,000 keys: each comparison goes one level down a balanced tree and halves what is left. 2^20 = 1,048,576, so it takes about **20** comparisons. An `unordered_map` usually needs about 1 hash step.
- `binary_search` is also O(log n), but only works on a **sorted** range.

### Iterator invalidation: a trace
```cpp
vector<int> v = {1, 2, 3};     // capacity maybe 3
int* p = &v[0];                // p points into the current array
for (int i = 0; i < 100; i++) v.push_back(i);   // vector grows: new array, old one freed
cout << *p;                    // UNDEFINED BEHAVIOUR: p points into freed memory
```
When the capacity runs out, `push_back` allocates a bigger array, copies the elements and frees the old one. Pointers and iterators taken before the growth still point to the old array. Take them again after the vector grows (or `reserve` enough space first).

### Choosing a container: scenarios
| Need | Choose | Reason |
| --- | --- | --- |
| Roll number -> marks, print roll numbers in order | `map<int, int>` | unique sorted keys |
| Fastest lookup by ID, order does not matter | `unordered_map` | O(1) average |
| Always serve the most urgent patient next | `priority_queue` | top O(1), push O(log n) |
| Playlist with many inserts in the middle at a held iterator | `list` | O(1) insert/erase with iterator |
| Random access by index, adding at the end | `vector` | O(1) index, amortised O(1) push_back |
| Adding and removing at both ends | `deque` | O(1) at both ends |

## 10.7 Common Mistakes to Avoid
1. **Mixing types in a single-T call:** `maxOf(3, 2.5)` does not compile. Use `maxOf<double>(3, 2.5)` or two type parameters.
2. **Forgetting the return type decides the result:** with `T add(T a, U b)`, `add(1, 2.5)` returns `3`, not `3.5`.
3. **Passing by value when you meant to change the argument:** a swap template needs `T&` parameters.
4. **Leaving out the type for a class template:** `Stack s;` does not compile; write `Stack<int> s;`.
5. **Defining members outside the class without the header:** you need `template <typename T>` and `Stack<T>::`.
6. **Putting template bodies in a .cpp file:** other files cannot instantiate them, giving an "undefined reference" link error.
7. **Expecting a specialization to catch "similar" types:** a `double` specialization does not catch `float`.
8. **Thinking all instantiations share statics:** in C++ `Counter<int>::n` and `Counter<double>::n` are separate (in Java they are shared).
9. **Using a type without the needed operator:** `sort` needs `operator<`, `maxOf` needs `>`.
10. **Reading a missing key with `map[]`:** it inserts the key with a default value and changes `size()`.
11. **Keeping pointers or iterators into a vector across `push_back`:** they may be invalidated.
12. **Thinking templates choose versions at run time:** they are resolved at compile time; for run-time choice use virtual functions.

## 10.8 Check Yourself (answers below)
1. For `template <typename T> T maxOf(T a, T b)`, what does `maxOf<int>(4.8, 4)` return?
2. A program calls `maxOf(1, 2)`, `maxOf(3, 4)`, `maxOf(1.5, 0.5)` and `maxOf<double>(2, 3.5)`. How many instantiations of `maxOf` are generated?
3. What does `half(9)` return for `template <typename T> T half(T x) { return x / 2; }`, and what does `half(9.0)` return?
4. With a general template `kind(T)` and a specialization `kind<double>(double)`, which version does `kind(2.0f)` use?
5. `priority_queue<int> pq;` receives 3, 8, 5. What is `pq.top()` after one `pop()`?
6. `map<string, int> m;` then `m["a"] = 1; m["b"]; m["a"] = 5;`. What are `m.size()` and the sum of the values?

**Answers:**

1. `4`. T is int, so 4.8 is truncated to 4; both values are 4.
2. Two: `maxOf<int>` and `maxOf<double>` (the explicit `<double>` call reuses the double version).
3. `4` (integer division) and `4.5` (real division).
4. The general version: `2.0f` is a float, not a double.
5. `5`. The max heap gives 8 first; after popping 8 the largest left is 5.
6. Size 2 (keys a and b) and sum 5 (a = 5, b = 0).

## 10.9 Quick Revision Box

- `template <typename T>` before a function or class creates a generic blueprint. `typename` and `class` mean the same there.
- Function templates **deduce** `T`; class templates need `Stack<int>` (C++17 can deduce from constructor arguments).
- One copy of source, **one instantiation per type** at compile time (per distinct type, not per call).
- Non-type parameters (`int N`) and **specialization** (`template <>`) customize behaviour; a specialization matches only its exact type.
- A normal function beats a template only on an exact tie; otherwise the better match wins.
- Each instantiation is a separate class with its own statics.
- Template bodies go in headers, or the linker reports undefined references.
- T must support every operation the body uses (`>`, `<`, `+`...), checked when the template is instantiated.
- Java generics: type erasure, one class, no primitives, shared statics. Python: duck typing, errors at run time.
- STL = containers + iterators + algorithms. `set`/`map` sorted unique keys (O(log n)); `unordered_map` O(1) average; `priority_queue` largest first; `map[]` inserts missing keys; vector growth invalidates pointers.
- Generic code = reusable and type-safe, with no run-time cost.

---

# 11. Exception Handling

## 11.1 The Big Idea

An **exception** is an **unexpected problem at run time** (divide by zero, file missing, bad input). **Exception handling** separates the **normal code** from the **error-handling code**, so errors cannot be silently ignored.

Think about what happens without exceptions. Every function that can fail returns a special value (for example `-1`), and every caller must remember to check it. One forgotten check, and the program carries on with bad data. With exceptions, a function that hits a problem **throws**, and the problem travels upward on its own until some code **catches** it. If nobody catches it, the program stops. It can never be quietly forgotten.

### Analogy: Fire alarm

A smoke detector (**throw**) raises an alarm. The building's emergency team (**catch**) deals with it. Normal work is not mixed with fire-fighting instructions.

The person who notices the smoke does not have to know how to fight the fire. They only raise the alarm. In the same way, a low-level function that finds a problem does not have to know what the program should do about it. It throws, and a higher level that **can** decide (for example, the screen that talks to the user) catches.

> **How to study this chapter:** for every code box, cover the output, trace the code on paper (which lines run, which are skipped, which destructors run), then check. NSCT questions on this topic are mostly "what does this print?" traces.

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

### Worked example: tracing the jump

| Step | Line | What happens | Printed so far |
| --- | --- | --- | --- |
| 1 | `divide(10, 2)` | b is not 0, returns 5.0 | `5` |
| 2 | `divide(5, 0)` | b is 0, `throw runtime_error(...)` | `5` |
| 3 | rest of `divide` | skipped: `return` never runs | `5` |
| 4 | `"not printed"` line | skipped: still inside the try block | `5` |
| 5 | `catch (const exception& e)` | runtime_error is an exception, so it matches | `5`, `Error: Division by zero` |
| 6 | `cout << "done"` | normal flow again after the try/catch | ... `done` |

Three rules to remember from this trace:
1. A `throw` is a **jump**. Nothing after it in the try block runs.
2. **Control never goes back** into the try block after the handler.
3. A `catch` block must come **directly after** its try block (or after another catch of the same try). No other statement may sit between them.

### Why does it work like this?
When `throw` runs, C++ creates the exception object and then searches **outward** for a handler: first the handlers of the try block it is in, then the try blocks of the function that called it, and so on. Every function it leaves on the way is ended at once. That is why a throw can travel from deep inside `divide` straight to `main`.

### Worked example: try inside a loop vs loop inside a try
Where you put the `try` decides whether the program keeps going.

```cpp
// (a) try INSIDE the loop: each pass is handled on its own
for (int i = 1; i <= 4; i++) {
    try {
        if (i % 2 == 0) throw i;
        cout << i;
    }
    catch (int x) { cout << "[" << x << "]"; }
}
// Output: 1[2]3[4]

// (b) loop INSIDE the try: the first throw ends the whole loop
try {
    for (int i = 1; i <= 4; i++) {
        if (i == 3) throw i;
        cout << i;
    }
}
catch (int x) { cout << "E" << x; }
// Output: 12E3
```

In (a) the handler ends, and the loop moves to the next pass. In (b) the throw leaves the try block, and the loop is inside the try block, so the loop is gone too.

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

### Why is matching so strict?
When you call a normal function, the compiler knows the argument types and can insert conversions (int to double, char to int). A throw is matched **at run time**, by looking at the type of the thrown object. To keep that search simple and fast, C++ allows only a few kinds of match:
- the **exact** type (`const` and `&` do not matter),
- a **base class** of the thrown type (that is why `catch (const exception&)` catches `runtime_error`),
- a pointer conversion (for example to `void*`).

There is **no** int-to-double, char-to-int or `const char*`-to-`std::string` conversion.

### Worked example: three throws, three handlers

```cpp
for (int i = 0; i < 3; i++) {
    try {
        if (i == 0) throw 1;
        if (i == 1) throw "two";              // type is const char*, NOT std::string
        throw string("three");
    }
    catch (int)           { cout << "I"; }
    catch (const string&) { cout << "S"; }
    catch (...)           { cout << "?"; }
}
```

| i | Thrown type | catch (int)? | catch (const string&)? | catch (...)? | Prints |
| --- | --- | --- | --- | --- | --- |
| 0 | `int` | yes | - | - | `I` |
| 1 | `const char*` | no | no (no conversion) | yes | `?` |
| 2 | `std::string` | no | yes | - | `S` |

**Output:** `I?S`. The string literal is the classic trap.

Another trap of the same kind: `throw 'x';` is a `char`, so `catch (int)` does **not** take it, but `catch (char)` does.

### Worked example: base handler first

```cpp
try { throw invalid_argument("bad"); }
catch (const exception& e)        { cout << "E"; }   // matches first
catch (const invalid_argument& e) { cout << "I"; }   // never reached
```

**Output:** `E`. `invalid_argument` **is an** `exception`, so the first handler wins. C++ only **warns** about this order; Java refuses to compile it (see 11.9). Fix: put `invalid_argument` first.

### What `catch (...)` must look like
`catch (...)` has to be the **last** handler of its try block. Writing it before another handler is a **compilation error** (g++: "'...' handler must be the last handler for its try block"). Inside `catch (...)` you cannot see the object, but you can still log something and rethrow it with `throw;`.

### Slicing: why catch by reference

```cpp
struct A { virtual string name() const { return "A"; } };
struct B : A { string name() const override { return "B"; } };

try { throw B(); }
catch (A a) { cout << a.name(); }            // by VALUE: prints A (sliced)

try { throw B(); }
catch (const A& a) { cout << a.name(); }     // by REFERENCE: prints B
```

Catching by value makes a **new `A`** copied from the `B`, so the `B` part (and its overridden functions) is cut off. A reference keeps the real object, so virtual functions such as `what()` work.

### Analogy: the hospital reception desk
Handlers are like reception desks checked in order: "Children's ward", "Heart ward", "General enquiries". A patient goes to the **first** desk that fits. If "General enquiries" (the base class) is first, every patient goes there and the specialist desks are never used. And the desks are strict: a sign saying "Heart ward" will not take a patient who "almost" fits.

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

### Why do destructors run before the handler?
The handler is outside the block (or function) where the objects live. To get there, C++ must **leave** those blocks, and leaving a block always destroys its locals, exactly as on a normal `}`. So by the time the first line of the `catch` body runs, every local object of the abandoned blocks is already gone.

```cpp
struct T { T() { cout << "+"; } ~T() { cout << "-"; } };
try {
    T t;
    throw 1;
}
catch (int) { cout << "C"; }
// Output: +-C   (not +C-)
```

### Worked example: unwinding through three functions

```cpp
struct T { char c; T(char ch) : c(ch) {} ~T() { cout << c; } };
void h() { T z('z'); throw 0; }
void g() { T y('y'); h(); T w('w'); }
int main() {
    try { T x('x'); g(); }
    catch (int) { cout << "!"; }
}
```

| Step | Where | Action | Printed |
| --- | --- | --- | --- |
| 1 | main's try | build x | |
| 2 | g | build y, call h | |
| 3 | h | build z, `throw 0` | |
| 4 | leave h | destroy z | `z` |
| 5 | leave g | destroy y (w was never built) | `zy` |
| 6 | leave main's try block | destroy x | `zyx` |
| 7 | handler | print ! | `zyx!` |

Destruction order is always **newest first** (reverse of construction). Objects that would have been created **after** the throw (like `w`) never exist, so nothing is destroyed for them.

### When a constructor throws
If a constructor throws, the object was **never fully constructed**, so **its own destructor does not run**. Members (and base classes) that were already built **are** destroyed.

```cpp
struct M { ~M() { cout << "m"; } };
struct W {
    M m;                                  // built first
    W()  { cout << "W"; throw 1; }
    ~W() { cout << "w"; }                 // never runs for this object
};
try { W w; }
catch (int) { cout << "C"; }
// Output: WmC
```

This is also why exceptions are the normal way to report a failed constructor: a constructor has **no return value**, so it cannot hand back an error code.

### Worked example: counting what leaks

```cpp
struct R {
    static int live;
    R()  { live++; }
    ~R() { live--; }
};
int R::live = 0;
void f() {
    R a;                       // local object
    unique_ptr<R> b(new R);    // owned by a smart pointer
    R* c = new R;              // raw pointer
    throw 1;
}
int main() {
    try { f(); } catch (int) {}
    cout << R::live;           // prints 1
}
```

| Object | Freed during unwinding? | live after |
| --- | --- | --- |
| (after 3 constructions) | | 3 |
| `a` | yes, it is a local object | 2 |
| `*b` | yes, `unique_ptr`'s destructor deletes it | 1 |
| `*c` | **no**: destroying the pointer `c` frees nothing | 1 |

**Lesson:** unwinding destroys **objects**, not the memory that raw pointers point to. Put every resource inside an owner object (`vector`, `string`, `unique_ptr`, `ifstream`, `lock_guard`).

### Analogy: leaving a hotel in a fire
When the alarm goes off you leave floor by floor. On each floor, staff (the destructors) automatically switch off the stoves and lock the rooms that **are on their list**. A stove you lit yourself without telling anyone (a raw `new`) is not on any list, so it stays on.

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

### Where each one comes from

| Exception | Header | Thrown by (examples) |
| --- | --- | --- |
| `exception` (base) | `<exception>` | base of all of these; `what()` is virtual |
| `logic_error`, `invalid_argument`, `out_of_range`, `length_error` | `<stdexcept>` | `stoi("abc")` gives `invalid_argument`; `v.at(99)` gives `out_of_range`; `v.reserve(v.max_size() + 1)` gives `length_error` |
| `runtime_error`, `overflow_error`, `underflow_error` | `<stdexcept>` | usually thrown by **your** code for problems found only at run time |
| `bad_alloc` | `<new>` | plain `new` when memory runs out (it does **not** return `nullptr`; only `new (nothrow)` and C's `malloc` do) |
| `bad_cast` | `<typeinfo>` | `dynamic_cast` to a **reference** that fails |

**Which family to throw?** A `logic_error` means the caller made a mistake that could have been avoided (a negative age, a bad index): use `invalid_argument` or `out_of_range`. A `runtime_error` means something outside the caller's control went wrong (a file disappeared, the network dropped).

### Worked example: `stoi` and its two exceptions

```cpp
cout << stoi("42x");          // 42: reads digits from the start, stops at 'x'
stoi("x42");                  // throws invalid_argument: no number at the start
stoi("99999999999");          // throws out_of_range: too big for a 32-bit int
```

`stoi` does **not** reject trailing letters, and it does **not** wrap a huge number. Untrusted input (from users or the network) should always be converted inside a `try`, or one bad value can end the whole program.

### Worked example: `at()` in a loop

```cpp
vector<int> v{4, 5, 6};
int s = 0;
for (int i = 0; i < 5; i++) {
    try { s += v.at(i); }
    catch (const out_of_range&) { s += 100; }
}
cout << s;    // 215
```

| i | v.at(i) | Action | s |
| --- | --- | --- | --- |
| 0 | 4 | add 4 | 4 |
| 1 | 5 | add 5 | 9 |
| 2 | 6 | add 6 | 15 |
| 3 | throws | handler adds 100 | 115 |
| 4 | throws | handler adds 100 | 215 |

### Worked example: `dynamic_cast`, pointer vs reference

```cpp
struct B { virtual ~B() {} };
struct D : B {};
B b;
D* p = dynamic_cast<D*>(&b);        // fails: returns nullptr
try { D& r = dynamic_cast<D&>(b); } // fails: a reference cannot be null, so it throws
catch (const bad_cast&) { cout << "bad_cast"; }
```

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

### Custom exceptions that carry data
Deriving from `runtime_error` (or `logic_error`) gives you a ready-made `what()` and lets you add your own fields:

```cpp
class InsufficientFunds : public runtime_error {
public:
    double need;
    InsufficientFunds(double n) : runtime_error("insufficient"), need(n) {}
};
void withdraw(double& bal, double amt) {
    if (amt > bal) throw InsufficientFunds(amt - bal);
    bal -= amt;                         // skipped when we throw
}
// bal = 300; withdraw(bal, 500) -> caught: e.what() is "insufficient", e.need is 200, bal still 300
```

Because the check and the throw come **before** `bal -= amt`, a failed withdrawal changes nothing. That is good design (see 11.8).

### `throw;` versus `throw e;`

```cpp
struct Base { virtual string n() const { return "Base"; } };
struct Der : Base { string n() const override { return "Der"; } };
try {
    try { throw Der(); }
    catch (Base& e) { throw e; }        // copies e as a Base: slicing!
}
catch (Base& e) { cout << e.n(); }      // prints Base
```

| Inside the handler | What is thrown | Outer handler sees |
| --- | --- | --- |
| `throw;` | the **original** object | `Der` |
| `throw e;` | a **new copy** of e's declared type (`Base`) | `Base` |

So always rethrow with plain `throw;`. (Writing `throw;` when **no** exception is being handled calls `std::terminate`.)

### A throw inside a handler goes outward

```cpp
try {
    try { throw 1; }
    catch (int)    { cout << "A"; throw 2.0; }
    catch (double) { cout << "B"; }     // NOT used: it only guards the inner try block
}
catch (double) { cout << "C"; }
// Output: AC
```

The handlers of a try block only guard the code **inside that try block**. An exception thrown from one handler is never caught by a sibling handler; it goes to the next enclosing try.

### More about `noexcept`

```cpp
void f() noexcept { throw 1; }          // compiles (with a warning)
int main() {
    try { f(); }
    catch (int) { cout << "caught"; }   // never runs
}
// std::terminate is called as soon as the int tries to leave f
```

- `noexcept(expr)` is also an **operator** that answers, at compile time, whether a call is declared not to throw: with `void f() noexcept {}` and `void g() {}`, `cout << noexcept(f()) << noexcept(g());` prints `10`. It checks the **declaration**, not the body.
- Since C++11, **destructors are `noexcept` by default**. So even outside unwinding, `struct D { ~D() { throw 1; } };` makes `{ D d; }` call `std::terminate`; a surrounding `catch (int)` never runs.
- **Why mark move constructors `noexcept`?** When a `vector` grows, it must move its elements to a new block. It promises the strong guarantee (11.8), so it **moves** an element only if the move constructor is `noexcept`; otherwise it **copies** (it uses `std::move_if_noexcept`). A move constructor without `noexcept` therefore makes `vector` slower.

```cpp
struct S {
    S() {}
    S(const S&) { cout << "C"; }
    S(S&&)      { cout << "M"; }     // not noexcept
};
vector<S> v;
v.reserve(1);
v.emplace_back();
v.emplace_back();    // grows: prints C (the old element is copied)
// With S(S&&) noexcept, the same code prints M.
```

## 11.7 Exceptions vs Error Codes

|  | Error codes | Exceptions |
| --- | --- | --- |
| Can be ignored by caller | Yes (easy to forget) | No (propagates until handled) |
| Normal code clean | No (checks after every call) | Yes |
| Performance | Cheap | Costly **only when thrown** |
| Good for | Expected, frequent "failures" | Truly exceptional problems |

### Why "costly only when thrown"?
Modern compilers use "zero-cost" exceptions: entering a `try` block adds almost no work. All the cost is paid when a throw actually happens: the object is created, tables are searched for a handler, and every frame is unwound. So a throw that happens once a day is free in practice, but a throw for 30% of a million records (300,000 throws a night) is a real slowdown.

### Decision guide

| Situation | Better choice | Why |
| --- | --- | --- |
| Required config file missing at start-up | Exception | Rare, and the program cannot work without it |
| Username not found in a list | Return `bool` / `optional` / `nullptr` | "Not found" is a normal answer |
| End of file in a read loop | Loop condition | Happens in every loop |
| User typed an invalid menu choice | Re-ask in a loop | Expected, frequent |
| Constructor cannot build the object | Exception | A constructor has no return value |
| A sensor library finds the device unplugged | Throw in the library, catch in the UI layer | The layer that can act decides what to do |

### Analogy: phone call vs letter in the post
An error code is a letter left on the doormat: the caller may never open it. An exception is a phone that keeps ringing until someone answers, or the building is closed (terminate).

### Exceptions and security
- **Fail closed.** A permission check that returns `true` from a `catch (...)` grants access whenever the database is down. On error, deny (return `false`) and log.
- **Never let untrusted input crash the server.** An uncaught exception reaches `main` and calls `std::terminate`, so one malformed request could stop every user's service. Catch parse errors at the request boundary and reject just that request.
- **Do not show internal error details to users.** Log them on the server.

## 11.8 Exception Safety Guarantees

When a function can throw, ask: "If it fails halfway, what state is the object left in?" There are three standard answers.

| Guarantee | Promise | Example |
| --- | --- | --- |
| **No-throw** | Never throws | destructors, `swap`, moves marked `noexcept` |
| **Strong** | Commit or roll back: if it throws, nothing changed | `vector::push_back` (when moves cannot throw or copies are used) |
| **Basic** | No leaks, object still valid, but its value may have changed | most operations at minimum |

### Worked example: a copy assignment that breaks on `bad_alloc`

```cpp
Buffer& Buffer::operator=(const Buffer& o) {
    if (this == &o) return *this;
    delete[] data;                 // old block freed first
    data = new char[o.size];       // if THIS throws...
    size = o.size;
    copy(o.data, o.data + size, data);
    return *this;
}
```

Trace the failure: `delete[] data` frees the old block. `new` throws. `data` still holds the address of the freed block (a **dangling pointer**). Later the destructor calls `delete[] data` again: a double free. Not even the basic guarantee holds.

**Fix (strong guarantee):** do the step that can throw **first**, into a temporary, and only change the object after it succeeds.

```cpp
Buffer& Buffer::operator=(const Buffer& o) {
    if (this == &o) return *this;
    char* fresh = new char[o.size];          // may throw: object untouched
    copy(o.data, o.data + o.size, fresh);
    delete[] data;                           // cannot throw
    data = fresh;
    size = o.size;
    return *this;
}
```

The same rule fixed `withdraw` in 11.6: check and throw before you change anything.

## 11.9 How Other Languages Differ (read this for language-neutral questions)

| Feature | C++ | Java | Python |
| --- | --- | --- | --- |
| Raise | `throw x;` (any type, even `int`) | `throw new E();` (must be a `Throwable`) | `raise E("msg")` |
| Handle | `catch (const E& e)` | `catch (E e)` | `except E as e:` |
| Catch anything | `catch (...)` | `catch (Throwable t)` | `except BaseException:` (or bare `except:`, not advised) |
| Clean-up | destructors (RAII), **no finally** | `finally`, try-with-resources | `finally`, `with` |
| Base caught before derived | compiles, warning only | **compile error** | allowed silently, first match wins |
| Integer division by zero | undefined behaviour, no exception | `ArithmeticException` | `ZeroDivisionError` |
| Checked exceptions | no | yes (must catch or declare `throws`) | no |

### Java examples

```java
// finally runs after catch, before the value is returned
static int f() {
    try { throw new RuntimeException(); }
    catch (RuntimeException e) { System.out.print("C "); return 1; }
    finally { System.out.print("F "); }
}
System.out.println(f());           // C F 1

// floating-point division by zero does NOT throw in Java
double d = 5.0 / 0;                // Infinity (only int division throws ArithmeticException)

// unreachable catch is a compile error in Java
try { throw new java.io.IOException("x"); }
catch (Exception e) { }
catch (java.io.IOException e) { }  // error: exception IOException has already been caught
```

Try-with-resources closes resources automatically in **reverse** order, like C++ destructors:

```java
try (R a = new R("a"); R b = new R("b")) {   // opens a, then b
    System.out.print("body ");
}                                             // closes b, then a
```

If a `catch` block throws a new exception, the `finally` still runs **before** that new exception reaches the outer handler.

### Python examples

```python
class AppError(Exception): pass
class DbError(AppError): pass

try:
    raise DbError("down")
except AppError as e:              # base clause catches the subclass
    print(type(e).__name__, e)     # DbError down

for v in ["3", None, "x"]:
    try:
        print(int(v) * 2, end=" ")
    except (ValueError, TypeError):    # a tuple catches several types
        print("skip", end=" ")
# 6 skip skip
```

A `try` with only `finally` (no `except`) runs the clean-up and then lets the exception continue to the caller.

## 11.10 Common Mistakes to Avoid

1. **Expecting code after a `throw` in the try block to run.** It is skipped, and control never comes back.
2. **Expecting conversions in handlers.** `throw 5` is not caught by `catch (double)`; `throw 'x'` is not caught by `catch (int)`; `throw "text"` is not caught by `catch (const string&)`.
3. **Putting a base-class handler before a derived one.** The base handler grabs everything. Order: most specific first, `catch (...)` last.
4. **Catching by value.** It slices derived exceptions and copies them. Use `const E&`.
5. **Rethrowing with `throw e;`.** It throws a sliced copy. Use `throw;`.
6. **Thinking a sibling handler catches a throw from another handler.** It goes to the enclosing try.
7. **Thinking the handler runs before local destructors.** Destructors of the abandoned blocks run first.
8. **Using raw `new` / `delete` in code that can throw.** The `delete` is skipped and memory leaks. Use `vector`, `unique_ptr` and other RAII owners.
9. **Expecting the destructor of a half-built object to run.** If its constructor throws, only the finished members are destroyed.
10. **Expecting `catch (...)` to catch integer division by zero or a null-pointer crash.** These are undefined behaviour, not C++ exceptions.
11. **Expecting `new` to return `nullptr`.** Plain `new` throws `bad_alloc`.
12. **Throwing from a destructor or from a `noexcept` function.** Both call `std::terminate` (destructors are `noexcept` by default since C++11).
13. **Using exceptions for normal, frequent outcomes** ("not found", end of file). Use return values; throws are expensive.
14. **Swallowing errors** with an empty `catch (...) {}` or "fail open" handlers that grant access on error.
15. **Looking for `finally` in C++.** It does not exist; use destructors.

## 11.11 Check Yourself (answers below)

1. What does this print?
   ```cpp
   try { cout << "1"; throw 2; cout << "3"; }
   catch (int x) { cout << x; }
   cout << "4";
   ```
2. `throw 'A';` is followed by `catch (int)` and then `catch (...)`. Which handler runs, and why?
3. A function builds a local `vector<int> v(1000)` and a raw `int* p = new int[1000];`, then throws. Which block of memory leaks?
4. A class `W` has a member `M m;`. W's constructor throws. Which destructors run: `~W`, `~M`, both or neither?
5. Inside `catch (Base& e)`, what is the difference between `throw;` and `throw e;` when the real object is a `Derived`?
6. A function checks 1,000,000 records a night and about 30% are invalid. Should it signal each invalid record with an exception? Why or why not?

**Answers**

1. `124`. 1 prints, the throw skips "3", the handler prints 2, then 4 prints after the try/catch.
2. `catch (...)`. Handler matching does no char-to-int promotion, so `catch (int)` does not match a `char`.
3. The raw `new int[1000]`. The vector is a local object, so its destructor frees its memory during unwinding; destroying the pointer `p` frees nothing.
4. Only `~M`. W was never fully constructed, so `~W` does not run; the already-built member m is destroyed.
5. `throw;` rethrows the original `Derived` object. `throw e;` throws a new copy of the static type `Base`, slicing off the `Derived` part.
6. No. That is about 300,000 throws, and throwing is expensive. An invalid record is an expected outcome, so return a status (or `bool` / `optional`) and keep exceptions for truly exceptional problems.

## 11.12 Quick Revision Box

- `try` (risky code) → `throw` (signal) → `catch` (handle).
- After a throw, the rest of the try block is skipped; after the handler, code continues **after** the whole try/catch.
- First matching handler wins; **no implicit conversions** (`int`≠`double`, `char`≠`int`, `"text"` is `const char*` not `string`); `catch(...)` last (otherwise compile error); derived before base.
- Catch by **`const&`**; `throw;` rethrows (`throw e;` slices).
- A throw inside a handler goes to the **enclosing** try, not to a sibling handler.
- **Stack unwinding** destroys locals, newest first, **before** the handler runs; use **RAII** to avoid leaks.
- Constructor throws → its own destructor does **not** run; built members are destroyed.
- Unhandled exception → `terminate()`. `at()` throws `out_of_range`; `[]` does not check. Plain `new` throws `bad_alloc`.
- `stoi`: `"42x"` → 42, `"x42"` → `invalid_argument`, too big → `out_of_range`.
- Never throw from destructors (they are `noexcept` by default); an exception leaving a `noexcept` function → `terminate()`; C++ has no `finally`.
- Mark move constructors `noexcept` so `vector` moves instead of copying.
- Exceptions cost almost nothing until thrown; use them for rare problems, return values for expected outcomes.
- Guarantees: no-throw, strong (commit or roll back), basic (valid, no leaks). Do the risky step first, change state last.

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
