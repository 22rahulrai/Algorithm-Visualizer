// Java samples. "//@3" at the end of a line links it to line 3 of the pseudocode, counted from 0.
// It is removed before the code is shown.
export default {
  "bubble-sort": String.raw`void bubbleSort(int[] a) {
    int n = a.length;
    for (int i = 0; i < n - 1; i++) { //@0
        boolean swapped = false; //@1
        for (int j = 0; j < n - i - 1; j++) { //@2
            if (a[j] > a[j + 1]) { //@3
                int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; //@4
                swapped = true; //@5
            }
        }
        if (!swapped) break; //@6
    }
}`,

  "selection-sort": String.raw`void selectionSort(int[] a) {
    int n = a.length;
    for (int i = 0; i < n - 1; i++) { //@0
        int min = i; //@1
        for (int j = i + 1; j < n; j++) { //@2
            if (a[j] < a[min]) { //@3
                min = j; //@4
            }
        }
        int t = a[i]; a[i] = a[min]; a[min] = t; //@5
    }
}`,

  "insertion-sort": String.raw`void insertionSort(int[] a) {
    int n = a.length;
    for (int i = 1; i < n; i++) { //@0
        int key = a[i]; //@1
        int j = i - 1; //@2
        while (j >= 0 && a[j] > key) { //@3
            a[j + 1] = a[j]; //@4
            j--; //@5
        }
        a[j + 1] = key; //@6
    }
}`,

  "merge-sort": String.raw`void merge(int[] a, int lo, int mid, int hi) {
    int[] temp = new int[hi - lo + 1];
    int i = lo, j = mid + 1, k = 0;
    while (i <= mid && j <= hi) { //@5
        if (a[i] <= a[j]) temp[k++] = a[i++]; //@6
        else temp[k++] = a[j++]; //@6
    }
    while (i <= mid) temp[k++] = a[i++]; //@7
    while (j <= hi) temp[k++] = a[j++]; //@7
    for (k = 0; k < temp.length; k++) a[lo + k] = temp[k]; //@8
}

void mergeSort(int[] a, int lo, int hi) { //@0
    if (lo >= hi) return; //@1
    int mid = (lo + hi) / 2; //@2
    mergeSort(a, lo, mid); //@3
    mergeSort(a, mid + 1, hi); //@4
    merge(a, lo, mid, hi);
}`,

  "quick-sort": String.raw`void swap(int[] a, int i, int j) {
    int t = a[i];
    a[i] = a[j];
    a[j] = t;
}

void quickSort(int[] a, int lo, int hi) { //@0
    if (lo >= hi) return; //@1
    int pivot = a[hi]; //@2
    int p = lo; //@3
    for (int i = lo; i < hi; i++) { //@4
        if (a[i] < pivot) { //@5
            swap(a, i, p); //@6
            p++; //@7
        }
    }
    swap(a, p, hi); //@8
    quickSort(a, lo, p - 1); //@9
    quickSort(a, p + 1, hi); //@10
}`,

  "random-quick-sort": String.raw`Random random = new Random();

void swap(int[] a, int i, int j) {
    int t = a[i];
    a[i] = a[j];
    a[j] = t;
}

void quickSort(int[] a, int lo, int hi) { //@0
    if (lo >= hi) return; //@1
    int r = lo + random.nextInt(hi - lo + 1); //@2
    swap(a, r, hi); //@2
    int pivot = a[hi]; //@3
    int p = lo; //@4
    for (int i = lo; i < hi; i++) { //@5
        if (a[i] < pivot) { //@6
            swap(a, i, p); //@7
            p++; //@8
        }
    }
    swap(a, p, hi); //@9
    quickSort(a, lo, p - 1); //@10
    quickSort(a, p + 1, hi); //@11
}`,

  "heap-sort": String.raw`void siftDown(int[] a, int i, int n) { //@3
    while (2 * i + 1 < n) {
        int child = 2 * i + 1; //@4
        if (child + 1 < n && a[child + 1] > a[child]) child++; //@4
        if (a[child] <= a[i]) return;
        int t = a[i]; a[i] = a[child]; a[child] = t; //@5
        i = child;
    }
}

void heapSort(int[] a) {
    int n = a.length;
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, i, n); //@0
    for (int end = n - 1; end > 0; end--) { //@1
        int t = a[0]; a[0] = a[end]; a[end] = t; //@2
        siftDown(a, 0, end); //@3
    }
}`,

  "counting-sort": String.raw`void countingSort(int[] a) {
    int[] count = new int[10]; //@0
    for (int x : a) { //@1
        count[x]++; //@2
    }
    int k = 0;
    for (int x = 0; x < 10; x++) { //@3
        for (int c = 0; c < count[x]; c++) a[k++] = x; //@4
    }
}`,

  "radix-sort": String.raw`void radixSort(int[] a) {
    int n = a.length;
    for (int place = 1; place <= 100; place *= 10) { //@0
        int[][] bucket = new int[10][n];
        int[] size = new int[10];
        for (int x : a) { //@1
            int d = x / place % 10; //@2
            bucket[d][size[d]++] = x; //@3
        }
        int k = 0;
        for (int d = 0; d < 10; d++) { //@4
            for (int i = 0; i < size[d]; i++) a[k++] = bucket[d][i]; //@4
        }
    }
}`,

  "linear-search": String.raw`int linearSearch(int[] a, int target) {
    for (int i = 0; i < a.length; i++) { //@0
        if (a[i] == target) //@1
            return i; //@2
    }
    return -1; //@3
}`,

  "binary-search": String.raw`int binarySearch(int[] a, int target) {
    int low = 0, high = a.length - 1; //@0
    while (low <= high) { //@1
        int mid = low + (high - low) / 2; //@2
        if (a[mid] == target) return mid; //@3
        if (a[mid] < target) //@4
            low = mid + 1; //@5
        else //@6
            high = mid - 1; //@7
    }
    return -1; //@8
}`,

  "cycle-finding": String.raw`int f(int x) {
    return (x * x + 1) % 17;   // use your own a, b, c and mod
}

int[] findCycle(int start) {
    int slow = f(start), fast = f(f(start)); //@0
    while (slow != fast) { //@1
        slow = f(slow); //@2
        fast = f(f(fast)); //@2
    }
    int tail = 0;
    slow = start; //@3
    while (slow != fast) { //@4
        slow = f(slow); //@4
        fast = f(fast); //@4
        tail++;
    }
    int length = 1; //@5
    fast = f(slow); //@6
    while (fast != slow) { //@6
        fast = f(fast); //@6
        length++; //@6
    }
    return new int[] { tail, length };
}`,

  "array": String.raw`int[] a = new int[100];
int n = 0;

int get(int i) { //@0
    return a[i]; //@1
}

void setAt(int i, int x) { //@2
    a[i] = x; //@3
}

void insert(int i, int x) { //@4
    for (int k = n; k > i; k--) //@5
        a[k] = a[k - 1]; //@6
    a[i] = x; //@7
    n++; //@7
}

void removeAt(int i) { //@8
    for (int k = i; k < n - 1; k++) //@9
        a[k] = a[k + 1]; //@10
    n--; //@11
}`,

  "bitmask": String.raw`int S = 34;

void setBit(int i) { //@0
    S = S | (1 << i); //@1
}

void clearBit(int i) { //@2
    S = S & ~(1 << i); //@3
}

void toggleBit(int i) { //@4
    S = S ^ (1 << i); //@5
}

boolean checkBit(int i) { //@6
    return (S & (1 << i)) != 0; //@7
}

int lowBit() { //@8
    return S & -S; //@9
}`,

  "stack": String.raw`int[] items = new int[8];
int top = -1;

void push(int x) { //@0
    if (top == 7) throw new RuntimeException("overflow"); //@1
    items[++top] = x; //@2
}

int pop() { //@3
    if (top == -1) throw new RuntimeException("underflow"); //@4
    return items[top--]; //@5
}

int peek() { //@6
    return items[top]; //@7
}`,

  "queue": String.raw`int[] items = new int[8];
int head = 0, used = 0;

void enqueue(int x) { //@0
    if (used == 8) throw new RuntimeException("overflow"); //@1
    items[(head + used) % 8] = x; //@2
    used++; //@2
}

int dequeue() { //@3
    if (used == 0) throw new RuntimeException("underflow"); //@4
    int x = items[head]; //@5
    head = (head + 1) % 8; //@5
    used--; //@5
    return x; //@5
}

int front() { //@6
    return items[head]; //@7
}`,

  "deque": String.raw`int[] items = new int[8];
int head = 0, used = 0;   // a circle of 8 slots

void pushFront(int x) { //@0
    head = (head + 7) % 8; //@1
    items[head] = x; //@1
    used++; //@1
}

void pushBack(int x) { //@2
    items[(head + used) % 8] = x; //@3
    used++; //@3
}

int popFront() { //@4
    int x = items[head]; //@5
    head = (head + 1) % 8; //@5
    used--; //@5
    return x; //@5
}

int popBack() { //@6
    used--; //@7
    return items[(head + used) % 8]; //@7
}`,

  "linked-list": String.raw`class Node {
    int val;
    Node next;
    Node(int val) { this.val = val; }
}

Node head = null;

void addFirst(int x) { //@0
    Node node = new Node(x); //@0
    node.next = head; //@1
    head = node; //@2
}

void addLast(int x) { //@3
    Node node = new Node(x); //@3
    if (head == null) { head = node; return; }
    Node last = head; //@4
    while (last.next != null) last = last.next; //@4
    last.next = node; //@5
}

Node find(int x) { //@6
    Node cur = head; //@7
    while (cur != null && cur.val != x) cur = cur.next; //@7
    return cur;
}

void remove(int x) { //@8
    Node prev = null, cur = head; //@9
    while (cur != null && cur.val != x) { //@9
        prev = cur; //@9
        cur = cur.next; //@9
    }
    if (cur == null) return;
    if (prev == null) head = cur.next; //@10
    else prev.next = cur.next; //@10
}`,

  "doubly-linked-list": String.raw`class Node {
    int val;
    Node prev, next;
    Node(int val) { this.val = val; }
}

Node head = null, tail = null;

void addFirst(int x) { //@0
    Node node = new Node(x); //@0
    node.next = head; //@1
    if (head != null) head.prev = node; //@1
    else tail = node;
    head = node; //@2
}

void addLast(int x) { //@3
    Node node = new Node(x); //@3
    node.prev = tail; //@4
    if (tail != null) tail.next = node; //@4
    else head = node;
    tail = node; //@5
}

void remove(int x) { //@6
    Node node = head; //@7
    while (node != null && node.val != x) node = node.next; //@7
    if (node == null) return;
    if (node.prev != null) node.prev.next = node.next; //@8
    else head = node.next; //@8
    if (node.next != null) node.next.prev = node.prev; //@9
    else tail = node.prev; //@9
}`,

  "bst-insert": String.raw`class Node {
    int val;
    Node left, right;
    Node(int val) { this.val = val; }
}

Node insert(Node root, int x) { //@0
    if (root == null) return new Node(x); //@1
    Node cur = root; //@2
    while (cur.val != x) { //@3
        if (x < cur.val) { //@4
            if (cur.left == null) cur.left = new Node(x); //@6
            cur = cur.left; //@4
        } else { //@5
            if (cur.right == null) cur.right = new Node(x); //@6
            cur = cur.right; //@5
        }
    }
    return root;
}`,

  "bst-search": String.raw`class Node {
    int val;
    Node left, right;
    Node(int val) { this.val = val; }
}

boolean contains(Node root, int target) {
    Node cur = root; //@0
    while (cur != null) { //@1
        if (target == cur.val) return true; //@2
        if (target < cur.val) cur = cur.left; //@3
        else cur = cur.right; //@4
    }
    return false; //@5
}`,

  "inorder": String.raw`class Node {
    int val;
    Node left, right;
    Node(int val) { this.val = val; }
}

void inorder(Node node, List<Integer> result) { //@0
    if (node == null) return; //@1
    inorder(node.left, result); //@2
    result.add(node.val); //@3
    inorder(node.right, result); //@4
}`,

  "preorder": String.raw`class Node {
    int val;
    Node left, right;
    Node(int val) { this.val = val; }
}

void preorder(Node node, List<Integer> result) { //@0
    if (node == null) return; //@1
    result.add(node.val); //@2
    preorder(node.left, result); //@3
    preorder(node.right, result); //@4
}`,

  "postorder": String.raw`class Node {
    int val;
    Node left, right;
    Node(int val) { this.val = val; }
}

void postorder(Node node, List<Integer> result) { //@0
    if (node == null) return; //@1
    postorder(node.left, result); //@2
    postorder(node.right, result); //@3
    result.add(node.val); //@4
}`,

  "levelorder": String.raw`class Node {
    int val;
    Node left, right;
    Node(int val) { this.val = val; }
}

void levelOrder(Node root, List<Integer> result) {
    Queue<Node> queue = new LinkedList<>(); //@0
    if (root != null) queue.offer(root); //@0
    while (!queue.isEmpty()) { //@1
        Node node = queue.poll(); //@2
        result.add(node.val); //@3
        if (node.left != null) queue.offer(node.left); //@4
        if (node.right != null) queue.offer(node.right); //@4
    }
}`,

  "bst-delete": String.raw`class Node {
    int val;
    Node left, right;
    Node(int val) { this.val = val; }
}

Node remove(Node node, int x) {
    if (node == null) return null; //@0
    if (x < node.val) node.left = remove(node.left, x); //@0
    else if (x > node.val) node.right = remove(node.right, x); //@0
    else if (node.left == null) return node.right; //@1,2
    else if (node.right == null) return node.left; //@3,4
    else { //@5
        Node s = node.right; //@6
        while (s.left != null) s = s.left; //@6
        node.val = s.val; //@7
        node.right = remove(node.right, s.val); //@8
    }
    return node;
}`,

  "avl": String.raw`class Node {
    int val;
    Node left, right;
    int height = 1;
    Node(int val) { this.val = val; }
}

int height(Node n) { return n == null ? 0 : n.height; }
int balance(Node n) { return height(n.left) - height(n.right); }
void update(Node n) {
    n.height = 1 + Math.max(height(n.left), height(n.right));
}

Node rotateRight(Node y) {
    Node x = y.left;
    y.left = x.right;
    x.right = y;
    update(y);
    update(x);
    return x;
}

Node rotateLeft(Node x) {
    Node y = x.right;
    x.right = y.left;
    y.left = x;
    update(x);
    update(y);
    return y;
}

Node insert(Node node, int x) {
    if (node == null) return new Node(x); //@0
    if (x < node.val) node.left = insert(node.left, x); //@0
    else if (x > node.val) node.right = insert(node.right, x); //@0
    else return node;
    update(node); //@1
    int b = balance(node); //@2
    if (b > 1) {
        if (x > node.left.val) node.left = rotateLeft(node.left); //@5
        return rotateRight(node); //@3,5
    }
    if (b < -1) {
        if (x < node.right.val) node.right = rotateRight(node.right); //@6
        return rotateLeft(node); //@4,6
    }
    return node;
}`,

  "heap": String.raw`int[] heap = new int[100];
int n = 0;

void insert(int x) { //@0
    int i = n++;
    heap[i] = x; //@1
    while (i > 0 && heap[i] > heap[(i - 1) / 2]) { //@2
        int t = heap[i]; heap[i] = heap[(i - 1) / 2]; heap[(i - 1) / 2] = t; //@3
        i = (i - 1) / 2;
    }
}

int extractMax() { //@4
    int max = heap[0]; //@5
    heap[0] = heap[--n]; //@5
    int i = 0;
    while (2 * i + 1 < n) {
        int child = 2 * i + 1; //@6
        if (child + 1 < n && heap[child + 1] > heap[child]) child++; //@6
        if (heap[child] <= heap[i]) break; //@8
        int t = heap[i]; heap[i] = heap[child]; heap[child] = t; //@7
        i = child; //@7
    }
    return max;
}`,

  "build-heap": String.raw`void siftDown(int[] a, int i, int n) { //@2
    while (2 * i + 1 < n) {
        int child = 2 * i + 1; //@3
        if (child + 1 < n && a[child + 1] > a[child]) child++; //@3
        if (a[child] <= a[i]) return; //@5
        int t = a[i]; a[i] = a[child]; a[child] = t; //@4
        i = child; //@4
    }
}

void buildHeap(int[] a) {
    int n = a.length;
    for (int i = n / 2 - 1; i >= 0; i--) //@0
        siftDown(a, i, n); //@1
}`,

  "hash-chaining": String.raw`List<Integer>[] table = new List[11];

int home(int x) {
    return ((x % 11) + 11) % 11;   // also works for x < 0
}

boolean find(int x) { //@3
    if (table[home(x)] == null) return false;
    for (int y : table[home(x)]) { //@4
        if (y == x) return true; //@4
    }
    return false; //@4
}

void insert(int x) { //@0
    int h = home(x); //@1
    if (table[h] == null) table[h] = new ArrayList<>();
    if (!find(x)) table[h].add(x); //@2
}

void remove(int x) { //@5
    int h = home(x); //@6
    if (table[h] != null) table[h].remove(Integer.valueOf(x)); //@6
}`,

  "union-find": String.raw`int[] parent;
int[] rank;

void makeSets(int n) {
    parent = new int[n];
    rank = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
}

int find(int x) { //@0
    if (parent[x] != x) //@1
        parent[x] = find(parent[x]); //@1,2
    return parent[x]; //@1
}

boolean union(int a, int b) { //@3
    int ra = find(a), rb = find(b); //@4
    if (ra == rb) return false; //@5
    if (rank[ra] < rank[rb]) { //@6
        int t = ra;
        ra = rb;
        rb = t;
    }
    parent[rb] = ra; //@6
    if (rank[ra] == rank[rb]) rank[ra]++; //@7
    return true;
}`,

  "fenwick-tree": String.raw`int n = 8;
int[] tree = new int[9];   // slots 1 to n

void add(int i, int x) { //@0
    while (i <= n) { //@1
        tree[i] += x; //@2
        i += i & -i; //@3
    }
}

int sum(int i) { //@4
    int total = 0;
    while (i > 0) { //@5
        total += tree[i]; //@6
        i -= i & -i; //@7
    }
    return total;
}`,

  "segment-tree": String.raw`int[] tree;

void build(int[] a, int node, int lo, int hi) {
    if (node == 1) tree = new int[4 * a.length];
    if (lo == hi) { tree[node] = a[lo]; return; }
    int mid = (lo + hi) / 2;
    build(a, 2 * node, lo, mid);
    build(a, 2 * node + 1, mid + 1, hi);
    tree[node] = tree[2 * node] + tree[2 * node + 1]; //@0
}

int query(int node, int lo, int hi, int l, int r) { //@1
    if (hi < l || r < lo) return 0; //@2
    if (l <= lo && hi <= r) return tree[node]; //@3
    int mid = (lo + hi) / 2;
    return query(2 * node, lo, mid, l, r) //@4
         + query(2 * node + 1, mid + 1, hi, l, r); //@4
}

void change(int node, int lo, int hi, int i, int x) { //@5
    if (lo == hi) { tree[node] = x; return; } //@6
    int mid = (lo + hi) / 2;
    if (i <= mid) change(2 * node, lo, mid, i, x);
    else change(2 * node + 1, mid + 1, hi, i, x);
    tree[node] = tree[2 * node] + tree[2 * node + 1]; //@7
}`,

  "fib-plain": String.raw`int fib(int n) { //@0
    if (n < 2) return n; //@1
    return fib(n - 1) + fib(n - 2); //@2
}`,

  "fib-memo": String.raw`int[] memo = new int[50];   // 0 means not known yet

int fib(int n) { //@0
    if (n < 2) return n; //@1
    if (memo[n] != 0) return memo[n]; //@2
    memo[n] = fib(n - 1) + fib(n - 2); //@3
    return memo[n]; //@4
}`,

  "graph-storage": String.raw`// nodes are 0 to n - 1, each edge is { u, v }
int[][] toMatrix(int n, int[][] edges) {
    int[][] matrix = new int[n][n];
    for (int[] e : edges) { //@0
        matrix[e[0]][e[1]] = 1; //@1
        matrix[e[1]][e[0]] = 1; //@1
    }
    return matrix;
}

List<List<Integer>> toList(int n, int[][] edges) {
    List<List<Integer>> list = new ArrayList<>();
    for (int i = 0; i < n; i++) list.add(new ArrayList<>());
    for (int[] e : edges) { //@0
        list.get(e[0]).add(e[1]); //@2
        list.get(e[1]).add(e[0]); //@2
    }
    return list;
}`,

  "bfs": String.raw`// adj[u] holds the neighbours of u
void bfs(int[][] adj, int start, List<Integer> order) {
    boolean[] seen = new boolean[adj.length];
    Queue<Integer> queue = new LinkedList<>();
    queue.offer(start); //@0
    seen[start] = true; //@0
    while (!queue.isEmpty()) { //@1
        int u = queue.poll(); //@2
        order.add(u); //@3
        for (int v : adj[u]) { //@4
            if (!seen[v]) { //@5
                seen[v] = true; //@6
                queue.offer(v); //@6
            }
        }
    }
}`,

  "dfs": String.raw`// adj[u] holds the neighbours of u
void dfs(int[][] adj, int u, boolean[] visited, List<Integer> order) { //@0
    visited[u] = true; //@1
    order.add(u); //@1
    for (int v : adj[u]) { //@2
        if (!visited[v]) //@3
            dfs(adj, v, visited, order); //@4
    }
} //@5`,

  "topological-sort": String.raw`// adj[u] holds the nodes that u points to
List<Integer> topoSort(int[][] adj) {
    int[] count = new int[adj.length]; //@0
    for (int[] list : adj) //@0
        for (int v : list) count[v]++; //@0
    Queue<Integer> queue = new LinkedList<>();
    for (int u = 0; u < adj.length; u++) //@1
        if (count[u] == 0) queue.offer(u); //@1
    List<Integer> order = new ArrayList<>();
    while (!queue.isEmpty()) { //@2
        int u = queue.poll(); //@3
        order.add(u); //@3
        for (int v : adj[u]) { //@4
            count[v]--; //@5
            if (count[v] == 0) queue.offer(v); //@6
        }
    }
    return order;   // shorter than n if there is a cycle //@7
}`,

  "bipartite": String.raw`boolean isBipartite(int[][] adj) {
    int[] colour = new int[adj.length];   // 0 means none
    for (int s = 0; s < adj.length; s++) {
        if (colour[s] != 0) continue;
        Queue<Integer> queue = new LinkedList<>();
        colour[s] = 1; //@0
        queue.offer(s); //@0
        while (!queue.isEmpty()) { //@1
            int u = queue.poll(); //@2
            for (int v : adj[u]) { //@3
                if (colour[v] == 0) { //@4
                    colour[v] = 3 - colour[u]; //@4
                    queue.offer(v); //@4
                } else if (colour[v] == colour[u]) { //@5
                    return false; //@5
                }
            }
        }
    }
    return true; //@6
}`,

  "bridges": String.raw`int[] num, low;
int counter = 1;
List<int[]> bridges = new ArrayList<>();
Set<Integer> cutNodes = new TreeSet<>();

// first call: num and low are new arrays of n zeros, parent is -1
void dfs(int[][] adj, int u, int parent) { //@0
    num[u] = low[u] = counter++; //@1
    int children = 0;
    for (int v : adj[u]) { //@2
        if (v == parent) continue;
        if (num[v] == 0) { //@3
            children++;
            dfs(adj, v, u); //@4
            low[u] = Math.min(low[u], low[v]); //@4
            if (low[v] > num[u]) bridges.add(new int[] { u, v }); //@5
            if (parent != -1 && low[v] >= num[u]) cutNodes.add(u); //@6
        } else { //@7
            low[u] = Math.min(low[u], num[v]); //@8
        }
    }
    if (parent == -1 && children > 1) cutNodes.add(u); //@6
}`,

  "scc": String.raw`// adj has the arrows, back has the same arrows turned around
void visit(int[][] adj, int u, boolean[] seen, List<Integer> finish) {
    seen[u] = true; //@0
    for (int v : adj[u]) //@0
        if (!seen[v]) visit(adj, v, seen, finish); //@0
    finish.add(u); //@0
}

void collect(int[][] back, int u, int id, int[] group) {
    group[u] = id; //@4
    for (int v : back[u]) //@4
        if (group[v] == 0) collect(back, v, id, group); //@4
}

int[] findGroups(int[][] adj, int[][] back) {
    int n = adj.length;
    boolean[] seen = new boolean[n];
    List<Integer> finish = new ArrayList<>();
    for (int u = 0; u < n; u++) //@0
        if (!seen[u]) visit(adj, u, seen, finish); //@0
    int[] group = new int[n]; //@1
    int groups = 0;
    for (int i = n - 1; i >= 0; i--) { //@2
        int u = finish.get(i); //@2
        if (group[u] == 0) collect(back, u, ++groups, group); //@3
    }
    return group;
}`,

  "matching": String.raw`// adj[u] holds the right nodes that u may pair with
int[] match;

boolean tryPair(int[][] adj, int u, boolean[] seen) { //@2
    for (int v : adj[u]) { //@3
        if (seen[v]) continue;
        seen[v] = true;
        if (match[v] == -1 || tryPair(adj, match[v], seen)) { //@4
            match[v] = u; //@5
            return true; //@5
        }
    }
    return false; //@6
}

int maxMatching(int[][] adj, int rightCount) {
    match = new int[rightCount];
    Arrays.fill(match, -1);
    int pairs = 0;
    for (int u = 0; u < adj.length; u++) { //@0
        boolean[] seen = new boolean[rightCount];
        if (tryPair(adj, u, seen)) pairs++; //@1
    }
    return pairs;
}`,

  "dijkstra": String.raw`// weight[u][v] is the edge length, 0 means no edge
int[] dijkstra(int[][] weight, int start) {
    int n = weight.length, INF = 1000000000;
    int[] dist = new int[n];
    int[] from = new int[n];
    boolean[] done = new boolean[n];
    Arrays.fill(dist, INF); //@0
    dist[start] = 0; //@0
    for (int round = 0; round < n; round++) { //@1
        int u = -1; //@2
        for (int i = 0; i < n; i++) //@2
            if (!done[i] && (u == -1 || dist[i] < dist[u])) u = i; //@2
        if (dist[u] == INF) break;
        done[u] = true; //@3
        for (int v = 0; v < n; v++) { //@4
            int w = weight[u][v]; //@4
            if (w > 0 && dist[u] + w < dist[v]) { //@5
                dist[v] = dist[u] + w; //@6
                from[v] = u; //@6
            }
        }
    }
    return dist;
}`,

  "bellman-ford": String.raw`// each edge is { u, v, w }
int[] bellmanFord(int n, int[][] edges, int start) {
    int INF = 1000000000;
    int[] dist = new int[n];
    Arrays.fill(dist, INF); //@0
    dist[start] = 0; //@0
    for (int round = 1; round < n; round++) { //@1
        boolean changed = false;
        for (int[] e : edges) { //@2
            int u = e[0], v = e[1], w = e[2]; //@2
            if (dist[u] != INF && dist[u] + w < dist[v]) { //@3
                dist[v] = dist[u] + w; //@4
                changed = true;
            }
        }
        if (!changed) break; //@5
    }
    for (int[] e : edges) //@6
        if (dist[e[0]] != INF && dist[e[0]] + e[2] < dist[e[1]]) //@6
            throw new RuntimeException("negative cycle"); //@6
    return dist;
}`,

  "kruskal": String.raw`int[] parent;

int find(int x) {
    if (parent[x] != x) parent[x] = find(parent[x]);
    return parent[x];
}

// each edge is { u, v, w }
int kruskal(int n, int[][] edges) {
    parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    Arrays.sort(edges, (x, y) -> x[2] - y[2]); //@0
    int total = 0;
    for (int[] e : edges) { //@1
        int u = find(e[0]), v = find(e[1]);
        if (u != v) { //@2
            parent[u] = v; //@3
            total += e[2]; //@3
        } //@4
    }
    return total;
}`,

  "prim": String.raw`// each edge is { u, v, w }
int prim(int n, int[][] edges, int start) {
    boolean[] inTree = new boolean[n];
    inTree[start] = true; //@0
    int total = 0;
    while (true) { //@1
        int best = -1;
        for (int i = 0; i < edges.length; i++) { //@2
            if (inTree[edges[i][0]] == inTree[edges[i][1]]) continue; //@2
            if (best == -1 || edges[i][2] < edges[best][2]) best = i; //@2
        }
        if (best == -1) return total;   // no edge leaves the tree //@1
        inTree[edges[best][0]] = true; //@3
        inTree[edges[best][1]] = true; //@3
        total += edges[best][2]; //@3
    }
}`,

  "max-flow": String.raw`// room[u][v] is how much more can flow from u to v
int maxFlow(int[][] room, int s, int t) {
    int n = room.length, total = 0; //@0
    while (true) { //@1
        int[] from = new int[n];
        Arrays.fill(from, -1);
        from[s] = s;
        Queue<Integer> queue = new LinkedList<>();
        queue.offer(s);
        while (!queue.isEmpty() && from[t] == -1) { //@1
            int u = queue.poll(); //@1
            for (int v = 0; v < n; v++) { //@1
                if (from[v] == -1 && room[u][v] > 0) { //@1
                    from[v] = u; //@1
                    queue.offer(v); //@1
                }
            }
        }
        if (from[t] == -1) return total; //@5
        int extra = 1000000000;
        for (int v = t; v != s; v = from[v]) //@2
            extra = Math.min(extra, room[from[v]][v]); //@2
        for (int v = t; v != s; v = from[v]) { //@3
            room[from[v]][v] -= extra; //@3
            room[v][from[v]] += extra;   // may be sent back later //@3
        }
        total += extra; //@4
    }
}`,

  "suffix-array": String.raw`Integer[] suffixArray(String text) {
    String s = text + "$";
    int n = s.length();
    Integer[] sa = new Integer[n];
    int[] rank = new int[n];
    for (int i = 0; i < n; i++) { //@0
        sa[i] = i; //@0
        rank[i] = s.charAt(i); //@0
    }
    for (int k = 1; ; k *= 2) { //@1
        int step = k;
        int[] old = rank;
        Comparator<Integer> order = (x, y) -> {
            if (old[x] != old[y]) return old[x] - old[y]; //@2
            int p = x + step < n ? old[x + step] : -1; //@2
            int q = y + step < n ? old[y + step] : -1; //@2
            return p - q; //@2
        };
        Arrays.sort(sa, order); //@3
        rank = new int[n];
        for (int i = 1; i < n; i++) { //@4
            boolean same = order.compare(sa[i - 1], sa[i]) == 0; //@4
            rank[sa[i]] = rank[sa[i - 1]] + (same ? 0 : 1); //@4
        }
        if (rank[sa[n - 1]] == n - 1) return sa; //@5
    }
}`,

  "suffix-tree": String.raw`class Node {
    String label;   // letters on the edge above this node
    Map<Character, Node> kids = new TreeMap<>();
    Node(String label) { this.label = label; }
}

Node buildSuffixTree(String text) {
    String s = text + "$";
    Node root = new Node("");
    for (int i = 0; i < s.length(); i++) { //@0
        String rest = s.substring(i); //@0
        Node node = root;
        while (node.kids.containsKey(rest.charAt(0))) { //@1
            Node kid = node.kids.get(rest.charAt(0)); //@1
            int k = 0; //@1
            while (k < kid.label.length() && kid.label.charAt(k) == rest.charAt(k)) k++; //@1
            if (k < kid.label.length()) { //@2
                Node mid = new Node(kid.label.substring(0, k)); //@2
                node.kids.put(rest.charAt(0), mid); //@2
                kid.label = kid.label.substring(k); //@2
                mid.kids.put(kid.label.charAt(0), kid); //@2
                kid = mid; //@2
            }
            node = kid;
            rest = rest.substring(k);
        }
        node.kids.put(rest.charAt(0), new Node(rest)); //@3
    }
    return root;
}`,

  "polygon-area": String.raw`double area(int[][] p) {
    int n = p.length, sum = 0; //@0
    for (int i = 0; i < n; i++) { //@1
        int[] a = p[i], b = p[(i + 1) % n]; //@1
        sum += a[0] * b[1] - b[0] * a[1]; //@2
    }
    return Math.abs(sum) / 2.0; //@3
}

boolean isConvex(int[][] p) { //@4
    int n = p.length;
    boolean left = false, right = false;
    for (int i = 0; i < n; i++) { //@4
        int[] a = p[i], b = p[(i + 1) % n], c = p[(i + 2) % n]; //@4
        int turn = (b[0] - a[0]) * (c[1] - a[1]) //@4
                 - (b[1] - a[1]) * (c[0] - a[0]); //@4
        if (turn > 0) left = true; //@4
        if (turn < 0) right = true; //@4
    }
    return !(left && right); //@4
}`,

  "point-in-polygon": String.raw`boolean isInside(int[][] p, int x, int y) {
    boolean inside = false; //@0
    int n = p.length; //@1
    for (int i = 0; i < n; i++) { //@2
        int[] a = p[i], b = p[(i + 1) % n]; //@2
        if ((a[1] > y) != (b[1] > y)) { //@3
            double cross = a[0] + (double)(b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); //@3
            if (x < cross) inside = !inside; //@3
        }
    }
    return inside; //@4
}`,

  "convex-hull": String.raw`// > 0 means a, b, c turn left
int turn(int[] a, int[] b, int[] c) {
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

// needs at least 3 different points, not all on one line
List<int[]> convexHull(int[][] p) {
    Arrays.sort(p, (a, b) -> a[0] != b[0] ? a[0] - b[0] : a[1] - b[1]); //@0
    int n = p.length;
    int[][] hull = new int[2 * n][];
    int k = 0;
    for (int i = 0; i < n; i++) { //@1
        while (k >= 2 && turn(hull[k - 2], hull[k - 1], p[i]) <= 0) //@2
            k--; //@3
        hull[k++] = p[i]; //@4
    }
    int lower = k + 1;
    for (int i = n - 2; i >= 0; i--) { //@5
        while (k >= lower && turn(hull[k - 2], hull[k - 1], p[i]) <= 0) //@2
            k--; //@3
        hull[k++] = p[i]; //@5
    }
    return Arrays.asList(hull).subList(0, k - 1);
}`,

  "vertex-cover": String.raw`// each edge is { u, v }
boolean[] vertexCover(int n, int[][] edges) {
    boolean[] cover = new boolean[n]; //@0
    for (int[] e : edges) { //@1
        if (!cover[e[0]] && !cover[e[1]]) { //@1
            cover[e[0]] = true; //@2
            cover[e[1]] = true; //@2
        }
    }
    return cover; //@3
}`,

  "steiner-tree": String.raw`// d[u][v] is the edge length, a very large number means no edge
// returns the total length of the paths that were joined
int steiner(int[][] d, int[] terminals) {
    int n = d.length, m = terminals.length;
    for (int k = 0; k < n; k++) //@0
        for (int i = 0; i < n; i++) //@0
            for (int j = 0; j < n; j++) //@0
                d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]); //@0
    boolean[] inTree = new boolean[m];
    inTree[0] = true; //@1
    int total = 0;
    for (int added = 1; added < m; added++) { //@2
        int best = -1, cost = 1000000000;
        for (int i = 0; i < m; i++) //@3
            for (int j = 0; j < m; j++) //@3
                if (inTree[i] && !inTree[j] && d[terminals[i]][terminals[j]] < cost) { //@3
                    best = j; //@3
                    cost = d[terminals[i]][terminals[j]]; //@3
                }
        if (best == -1) return -1;   // cannot be reached
        inTree[best] = true; //@4
        total += cost; //@4
    }
    return total;
}`,

  "travelling-salesperson": String.raw`double dist(int[] a, int[] b) {
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

int[] shortTour(int[][] p) {
    int n = p.length;
    int[] tour = new int[n];   // starts at city 0 //@0
    boolean[] visited = new boolean[n];
    visited[0] = true;
    for (int i = 1; i < n; i++) { //@1
        int here = tour[i - 1], near = -1;
        for (int c = 0; c < n; c++) //@2
            if (!visited[c] && (near == -1 || dist(p[here], p[c]) < dist(p[here], p[near]))) near = c; //@2
        tour[i] = near; //@2
        visited[near] = true;
    } //@3
    boolean improved = true;
    while (improved) { //@4
        improved = false;
        for (int i = 0; i < n - 1; i++) {
            for (int j = i + 1; j < n; j++) {
                int[] a = p[tour[i]], b = p[tour[i + 1]];
                int[] c = p[tour[j]], d = p[tour[(j + 1) % n]];
                double saved = dist(a, b) + dist(c, d) - dist(a, c) - dist(b, d); //@4
                if (saved > 1e-9) { //@4
                    for (int l = i + 1, r = j; l < r; l++, r--) { //@5
                        int t = tour[l]; tour[l] = tour[r]; tour[r] = t; //@5
                    }
                    improved = true;
                }
            }
        }
    }
    return tour;
}`,

  "np-reductions": String.raw`// adj[u][v] is true if there is an edge, s marks the chosen nodes
boolean isIndependent(boolean[][] adj, boolean[] s) { //@0
    for (int u = 0; u < s.length; u++) //@0
        for (int v = u + 1; v < s.length; v++) //@0
            if (s[u] && s[v] && adj[u][v]) return false; //@0
    return true; //@0
}

// the nodes outside s touch every edge exactly when s is independent
boolean restIsCover(boolean[][] adj, boolean[] s) { //@1
    return isIndependent(adj, s); //@1
}

// s is a clique exactly when it is independent in the flipped graph
boolean isClique(boolean[][] adj, boolean[] s) { //@3
    int n = s.length;
    boolean[][] flipped = new boolean[n][n]; //@2
    for (int u = 0; u < n; u++) { //@2
        for (int v = 0; v < n; v++) flipped[u][v] = u != v && !adj[u][v]; //@2
    }
    return isIndependent(flipped, s); //@3
}`,

  "hash-linear": String.raw`int[] table = new int[11];
int[] state = new int[11];   // 0 empty, 1 used, 2 deleted

int slot(int x, int i) {
    int home = ((x % 11) + 11) % 11; //@1
    return (home + i) % 11; //@2
}

int find(int x) { //@4
    for (int i = 0; i < 11; i++) { //@5
        int s = slot(x, i); //@5
        if (state[s] == 0) return -1; //@6
        if (state[s] == 1 && table[s] == x) return s; //@6
    }
    return -1;
}

boolean insert(int x) { //@0
    if (find(x) != -1) return true;
    for (int i = 0; i < 11; i++) { //@2
        int s = slot(x, i); //@2
        if (state[s] != 1) { //@3
            table[s] = x; //@3
            state[s] = 1; //@3
            return true;
        }
    }
    return false;   // no free slot
}

void remove(int x) { //@7
    int s = find(x); //@8
    if (s != -1) state[s] = 2; //@8
}`,

  "hash-quadratic": String.raw`int[] table = new int[11];
int[] state = new int[11];   // 0 empty, 1 used, 2 deleted

int slot(int x, int i) {
    int home = ((x % 11) + 11) % 11; //@1
    return (home + i * i) % 11; //@2
}

int find(int x) { //@4
    for (int i = 0; i < 11; i++) { //@5
        int s = slot(x, i); //@5
        if (state[s] == 0) return -1; //@6
        if (state[s] == 1 && table[s] == x) return s; //@6
    }
    return -1;
}

boolean insert(int x) { //@0
    if (find(x) != -1) return true;
    for (int i = 0; i < 11; i++) { //@2
        int s = slot(x, i); //@2
        if (state[s] != 1) { //@3
            table[s] = x; //@3
            state[s] = 1; //@3
            return true;
        }
    }
    return false;   // no free slot
}

void remove(int x) { //@7
    int s = find(x); //@8
    if (s != -1) state[s] = 2; //@8
}`,

  "hash-double": String.raw`int[] table = new int[11];
int[] state = new int[11];   // 0 empty, 1 used, 2 deleted

int slot(int x, int i) {
    int home = ((x % 11) + 11) % 11; //@1
    return (home + i * (7 - ((x % 7) + 7) % 7)) % 11; //@2
}

int find(int x) { //@4
    for (int i = 0; i < 11; i++) { //@5
        int s = slot(x, i); //@5
        if (state[s] == 0) return -1; //@6
        if (state[s] == 1 && table[s] == x) return s; //@6
    }
    return -1;
}

boolean insert(int x) { //@0
    if (find(x) != -1) return true;
    for (int i = 0; i < 11; i++) { //@2
        int s = slot(x, i); //@2
        if (state[s] != 1) { //@3
            table[s] = x; //@3
            state[s] = 1; //@3
            return true;
        }
    }
    return false;   // no free slot
}

void remove(int x) { //@7
    int s = find(x); //@8
    if (s != -1) state[s] = 2; //@8
}`,
};
