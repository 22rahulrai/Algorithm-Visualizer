// Python samples. "#@3" at the end of a line links it to line 3 of the pseudocode, counted from 0.
// It is removed before the code is shown.
export default {
  "bubble-sort": String.raw`def bubble_sort(a):
    n = len(a)
    for i in range(n - 1): #@0
        swapped = False #@1
        for j in range(n - i - 1): #@2
            if a[j] > a[j + 1]: #@3
                a[j], a[j + 1] = a[j + 1], a[j] #@4
                swapped = True #@5
        if not swapped: #@6
            break #@6`,

  "selection-sort": String.raw`def selection_sort(a):
    n = len(a)
    for i in range(n - 1): #@0
        smallest = i #@1
        for j in range(i + 1, n): #@2
            if a[j] < a[smallest]: #@3
                smallest = j #@4
        a[i], a[smallest] = a[smallest], a[i] #@5`,

  "insertion-sort": String.raw`def insertion_sort(a):
    for i in range(1, len(a)): #@0
        key = a[i] #@1
        j = i - 1 #@2
        while j >= 0 and a[j] > key: #@3
            a[j + 1] = a[j] #@4
            j -= 1 #@5
        a[j + 1] = key #@6`,

  "merge-sort": String.raw`def merge(a, lo, mid, hi):
    temp = []
    i, j = lo, mid + 1
    while i <= mid and j <= hi: #@5
        if a[i] <= a[j]: #@6
            temp.append(a[i]) #@6
            i += 1
        else:
            temp.append(a[j]) #@6
            j += 1
    temp += a[i:mid + 1] + a[j:hi + 1] #@7
    a[lo:hi + 1] = temp #@8


def merge_sort(a, lo, hi): #@0
    if lo >= hi: #@1
        return #@1
    mid = (lo + hi) // 2 #@2
    merge_sort(a, lo, mid) #@3
    merge_sort(a, mid + 1, hi) #@4
    merge(a, lo, mid, hi)`,

  "quick-sort": String.raw`def quick_sort(a, lo, hi): #@0
    if lo >= hi: #@1
        return #@1
    pivot = a[hi] #@2
    p = lo #@3
    for i in range(lo, hi): #@4
        if a[i] < pivot: #@5
            a[i], a[p] = a[p], a[i] #@6
            p += 1 #@7
    a[p], a[hi] = a[hi], a[p] #@8
    quick_sort(a, lo, p - 1) #@9
    quick_sort(a, p + 1, hi) #@10`,

  "random-quick-sort": String.raw`import random


def quick_sort(a, lo, hi): #@0
    if lo >= hi: #@1
        return #@1
    r = random.randint(lo, hi) #@2
    a[r], a[hi] = a[hi], a[r] #@2
    pivot = a[hi] #@3
    p = lo #@4
    for i in range(lo, hi): #@5
        if a[i] < pivot: #@6
            a[i], a[p] = a[p], a[i] #@7
            p += 1 #@8
    a[p], a[hi] = a[hi], a[p] #@9
    quick_sort(a, lo, p - 1) #@10
    quick_sort(a, p + 1, hi) #@11`,

  "heap-sort": String.raw`def sift_down(a, i, n): #@3
    while 2 * i + 1 < n:
        child = 2 * i + 1 #@4
        if child + 1 < n and a[child + 1] > a[child]: #@4
            child += 1 #@4
        if a[child] <= a[i]:
            return
        a[i], a[child] = a[child], a[i] #@5
        i = child


def heap_sort(a):
    n = len(a)
    for i in range(n // 2 - 1, -1, -1): #@0
        sift_down(a, i, n) #@0
    for end in range(n - 1, 0, -1): #@1
        a[0], a[end] = a[end], a[0] #@2
        sift_down(a, 0, end) #@3`,

  "counting-sort": String.raw`def counting_sort(a):
    count = [0] * 10 #@0
    for x in a: #@1
        count[x] += 1 #@2
    k = 0
    for x in range(10): #@3
        for _ in range(count[x]): #@4
            a[k] = x #@4
            k += 1`,

  "radix-sort": String.raw`def radix_sort(a):
    for place in (1, 10, 100): #@0
        buckets = [[] for _ in range(10)]
        for x in a: #@1
            d = x // place % 10 #@2
            buckets[d].append(x) #@3
        a[:] = [x for b in buckets for x in b] #@4`,

  "linear-search": String.raw`def linear_search(a, target):
    for i in range(len(a)): #@0
        if a[i] == target: #@1
            return i #@2
    return -1 #@3`,

  "binary-search": String.raw`def binary_search(a, target):
    low, high = 0, len(a) - 1 #@0
    while low <= high: #@1
        mid = (low + high) // 2 #@2
        if a[mid] == target: #@3
            return mid #@3
        if a[mid] < target: #@4
            low = mid + 1 #@5
        else: #@6
            high = mid - 1 #@7
    return -1 #@8`,

  "cycle-finding": String.raw`def f(x):
    return (x * x + 1) % 17  # use your own a, b, c and mod


def find_cycle(start):
    slow, fast = f(start), f(f(start)) #@0
    while slow != fast: #@1
        slow = f(slow) #@2
        fast = f(f(fast)) #@2
    tail = 0
    slow = start #@3
    while slow != fast: #@4
        slow, fast = f(slow), f(fast) #@4
        tail += 1
    length = 1 #@5
    fast = f(slow) #@6
    while fast != slow: #@6
        fast = f(fast) #@6
        length += 1 #@6
    return tail, length`,

  "array": String.raw`a = []


def get(i): #@0
    return a[i] #@1


def set_value(i, x): #@2
    a[i] = x #@3


def insert(i, x): #@4
    a.append(x)
    for k in range(len(a) - 1, i, -1): #@5
        a[k] = a[k - 1] #@6
    a[i] = x #@7


def remove_at(i): #@8
    for k in range(i, len(a) - 1): #@9
        a[k] = a[k + 1] #@10
    a.pop() #@11`,

  "bitmask": String.raw`S = 34


def set_bit(i): #@0
    global S
    S = S | (1 << i) #@1


def clear_bit(i): #@2
    global S
    S = S & ~(1 << i) #@3


def toggle_bit(i): #@4
    global S
    S = S ^ (1 << i) #@5


def check_bit(i): #@6
    return (S & (1 << i)) != 0 #@7


def low_bit(): #@8
    return S & -S #@9`,

  "stack": String.raw`stack = []


def push(x): #@0
    if len(stack) == 8: #@1
        raise OverflowError("overflow") #@1
    stack.append(x) #@2


def pop(): #@3
    if not stack: #@4
        raise IndexError("underflow") #@4
    return stack.pop() #@5


def peek(): #@6
    return stack[-1] #@7`,

  "queue": String.raw`from collections import deque

queue = deque()


def enqueue(x): #@0
    if len(queue) == 8: #@1
        raise OverflowError("overflow") #@1
    queue.append(x) #@2


def dequeue(): #@3
    if not queue: #@4
        raise IndexError("underflow") #@4
    return queue.popleft() #@5


def front(): #@6
    return queue[0] #@7`,

  "deque": String.raw`from collections import deque

items = deque()


def push_front(x): #@0
    items.appendleft(x) #@1


def push_back(x): #@2
    items.append(x) #@3


def pop_front(): #@4
    return items.popleft() #@5


def pop_back(): #@6
    return items.pop() #@7`,

  "linked-list": String.raw`class Node:
    def __init__(self, val):
        self.val = val
        self.next = None


head = None


def add_first(x): #@0
    global head
    node = Node(x) #@0
    node.next = head #@1
    head = node #@2


def add_last(x): #@3
    global head
    node = Node(x) #@3
    if head is None:
        head = node
        return
    last = head #@4
    while last.next: #@4
        last = last.next #@4
    last.next = node #@5


def find(x): #@6
    cur = head #@7
    while cur and cur.val != x: #@7
        cur = cur.next #@7
    return cur


def remove(x): #@8
    global head
    prev, cur = None, head #@9
    while cur and cur.val != x: #@9
        prev, cur = cur, cur.next #@9
    if cur is None:
        return
    if prev is None: #@10
        head = cur.next #@10
    else:
        prev.next = cur.next #@10`,

  "doubly-linked-list": String.raw`class Node:
    def __init__(self, val):
        self.val = val
        self.prev = None
        self.next = None


head = None
tail = None


def add_first(x): #@0
    global head, tail
    node = Node(x) #@0
    node.next = head #@1
    if head:
        head.prev = node #@1
    else:
        tail = node
    head = node #@2


def add_last(x): #@3
    global head, tail
    node = Node(x) #@3
    node.prev = tail #@4
    if tail:
        tail.next = node #@4
    else:
        head = node
    tail = node #@5


def remove(x): #@6
    global head, tail
    node = head #@7
    while node and node.val != x: #@7
        node = node.next #@7
    if node is None:
        return
    if node.prev:
        node.prev.next = node.next #@8
    else:
        head = node.next #@8
    if node.next:
        node.next.prev = node.prev #@9
    else:
        tail = node.prev #@9`,

  "bst-insert": String.raw`class Node:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None


def insert(root, x): #@0
    if root is None: #@1
        return Node(x) #@1
    cur = root #@2
    while cur.val != x: #@3
        if x < cur.val: #@4
            if cur.left is None:
                cur.left = Node(x) #@6
            cur = cur.left #@4
        else: #@5
            if cur.right is None:
                cur.right = Node(x) #@6
            cur = cur.right #@5
    return root`,

  "bst-search": String.raw`class Node:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None


def contains(root, target):
    cur = root #@0
    while cur: #@1
        if target == cur.val: #@2
            return True #@2
        if target < cur.val: #@3
            cur = cur.left #@3
        else: #@4
            cur = cur.right #@4
    return False #@5`,

  "inorder": String.raw`class Node:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None


def inorder(node, result): #@0
    if node is None: #@1
        return #@1
    inorder(node.left, result) #@2
    result.append(node.val) #@3
    inorder(node.right, result) #@4`,

  "preorder": String.raw`class Node:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None


def preorder(node, result): #@0
    if node is None: #@1
        return #@1
    result.append(node.val) #@2
    preorder(node.left, result) #@3
    preorder(node.right, result) #@4`,

  "postorder": String.raw`class Node:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None


def postorder(node, result): #@0
    if node is None: #@1
        return #@1
    postorder(node.left, result) #@2
    postorder(node.right, result) #@3
    result.append(node.val) #@4`,

  "levelorder": String.raw`from collections import deque


class Node:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None


def level_order(root, result):
    queue = deque([root] if root else []) #@0
    while queue: #@1
        node = queue.popleft() #@2
        result.append(node.val) #@3
        if node.left: #@4
            queue.append(node.left) #@4
        if node.right: #@4
            queue.append(node.right) #@4`,

  "bst-delete": String.raw`class Node:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None


def remove(node, x):
    if node is None: #@0
        return None #@0
    if x < node.val: #@0
        node.left = remove(node.left, x) #@0
    elif x > node.val: #@0
        node.right = remove(node.right, x) #@0
    elif node.left is None: #@1
        return node.right #@2
    elif node.right is None: #@3
        return node.left #@4
    else: #@5
        s = node.right #@6
        while s.left: #@6
            s = s.left #@6
        node.val = s.val #@7
        node.right = remove(node.right, s.val) #@8
    return node`,

  "avl": String.raw`class Node:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None
        self.height = 1


def height(n):
    return n.height if n else 0


def balance(n):
    return height(n.left) - height(n.right)


def update(n):
    n.height = 1 + max(height(n.left), height(n.right))


def rotate_right(y):
    x = y.left
    y.left, x.right = x.right, y
    update(y)
    update(x)
    return x


def rotate_left(x):
    y = x.right
    x.right, y.left = y.left, x
    update(x)
    update(y)
    return y


def insert(node, x):
    if node is None: #@0
        return Node(x) #@0
    if x < node.val: #@0
        node.left = insert(node.left, x) #@0
    elif x > node.val: #@0
        node.right = insert(node.right, x) #@0
    else:
        return node
    update(node) #@1
    b = balance(node) #@2
    if b > 1:
        if x > node.left.val: #@5
            node.left = rotate_left(node.left) #@5
        return rotate_right(node) #@3,5
    if b < -1:
        if x < node.right.val: #@6
            node.right = rotate_right(node.right) #@6
        return rotate_left(node) #@4,6
    return node`,

  "heap": String.raw`heap = []


def insert(x): #@0
    heap.append(x) #@1
    i = len(heap) - 1
    while i > 0 and heap[i] > heap[(i - 1) // 2]: #@2
        p = (i - 1) // 2
        heap[i], heap[p] = heap[p], heap[i] #@3
        i = p


def extract_max(): #@4
    biggest = heap[0] #@5
    last = heap.pop() #@5
    if heap:
        heap[0] = last #@5
    i = 0
    while 2 * i + 1 < len(heap):
        child = 2 * i + 1 #@6
        if child + 1 < len(heap) and heap[child + 1] > heap[child]: #@6
            child += 1 #@6
        if heap[child] <= heap[i]: #@8
            break #@8
        heap[i], heap[child] = heap[child], heap[i] #@7
        i = child #@7
    return biggest`,

  "build-heap": String.raw`def sift_down(a, i, n): #@2
    while 2 * i + 1 < n:
        child = 2 * i + 1 #@3
        if child + 1 < n and a[child + 1] > a[child]: #@3
            child += 1 #@3
        if a[child] <= a[i]: #@5
            return #@5
        a[i], a[child] = a[child], a[i] #@4
        i = child #@4


def build_heap(a):
    n = len(a)
    for i in range(n // 2 - 1, -1, -1): #@0
        sift_down(a, i, n) #@1`,

  "hash-chaining": String.raw`table = [[] for _ in range(11)]


def insert(x): #@0
    home = x % 11 #@1
    if x not in table[home]:
        table[home].append(x) #@2


def find(x): #@3
    return x in table[x % 11] #@4


def remove(x): #@5
    if x in table[x % 11]: #@6
        table[x % 11].remove(x) #@6`,

  "union-find": String.raw`parent = []
rank = []


def make_sets(n):
    parent[:] = range(n)
    rank[:] = [0] * n


def find(x): #@0
    if parent[x] != x: #@1
        parent[x] = find(parent[x]) #@1,2
    return parent[x] #@1


def union(a, b): #@3
    ra, rb = find(a), find(b) #@4
    if ra == rb: #@5
        return False #@5
    if rank[ra] < rank[rb]: #@6
        ra, rb = rb, ra
    parent[rb] = ra #@6
    if rank[ra] == rank[rb]: #@7
        rank[ra] += 1 #@7
    return True`,

  "fenwick-tree": String.raw`n = 8
tree = [0] * (n + 1)  # slots 1 to n


def add(i, x): #@0
    while i <= n: #@1
        tree[i] += x #@2
        i += i & -i #@3


def prefix_sum(i): #@4
    total = 0
    while i > 0: #@5
        total += tree[i] #@6
        i -= i & -i #@7
    return total`,

  "segment-tree": String.raw`tree = {}


def build(a, node, lo, hi):
    if lo == hi:
        tree[node] = a[lo]
        return
    mid = (lo + hi) // 2
    build(a, 2 * node, lo, mid)
    build(a, 2 * node + 1, mid + 1, hi)
    tree[node] = tree[2 * node] + tree[2 * node + 1] #@0


def query(node, lo, hi, l, r): #@1
    if hi < l or r < lo: #@2
        return 0 #@2
    if l <= lo and hi <= r: #@3
        return tree[node] #@3
    mid = (lo + hi) // 2
    return (query(2 * node, lo, mid, l, r) #@4
            + query(2 * node + 1, mid + 1, hi, l, r)) #@4


def set_value(node, lo, hi, i, x): #@5
    if lo == hi: #@6
        tree[node] = x #@6
        return
    mid = (lo + hi) // 2
    if i <= mid:
        set_value(2 * node, lo, mid, i, x)
    else:
        set_value(2 * node + 1, mid + 1, hi, i, x)
    tree[node] = tree[2 * node] + tree[2 * node + 1] #@7`,

  "fib-plain": String.raw`def fib(n): #@0
    if n < 2: #@1
        return n #@1
    return fib(n - 1) + fib(n - 2) #@2`,

  "fib-memo": String.raw`memo = {}


def fib(n): #@0
    if n < 2: #@1
        return n #@1
    if n in memo: #@2
        return memo[n] #@2
    memo[n] = fib(n - 1) + fib(n - 2) #@3
    return memo[n] #@4`,

  "graph-storage": String.raw`# nodes are 0 to n - 1, each edge is (u, v)
def to_matrix(n, edges):
    matrix = [[0] * n for _ in range(n)]
    for u, v in edges: #@0
        matrix[u][v] = 1 #@1
        matrix[v][u] = 1 #@1
    return matrix


def to_list(n, edges):
    neighbours = [[] for _ in range(n)]
    for u, v in edges: #@0
        neighbours[u].append(v) #@2
        neighbours[v].append(u) #@2
    return neighbours`,

  "bfs": String.raw`from collections import deque


# adj[u] holds the neighbours of u
def bfs(adj, start, order):
    seen = {start} #@0
    queue = deque([start]) #@0
    while queue: #@1
        u = queue.popleft() #@2
        order.append(u) #@3
        for v in adj[u]: #@4
            if v not in seen: #@5
                seen.add(v) #@6
                queue.append(v) #@6`,

  "dfs": String.raw`# adj[u] holds the neighbours of u
def dfs(adj, u, visited, order): #@0
    visited.add(u) #@1
    order.append(u) #@1
    for v in adj[u]: #@2
        if v not in visited: #@3
            dfs(adj, v, visited, order) #@4
    return #@5`,

  "topological-sort": String.raw`from collections import deque


# adj[u] holds the nodes that u points to
def topo_sort(adj):
    count = [0] * len(adj) #@0
    for targets in adj: #@0
        for v in targets: #@0
            count[v] += 1 #@0
    queue = deque(u for u in range(len(adj)) if count[u] == 0) #@1
    order = []
    while queue: #@2
        u = queue.popleft() #@3
        order.append(u) #@3
        for v in adj[u]: #@4
            count[v] -= 1 #@5
            if count[v] == 0: #@6
                queue.append(v) #@6
    return order  # shorter than n if there is a cycle #@7`,

  "bipartite": String.raw`from collections import deque


def is_bipartite(adj):
    colour = [0] * len(adj)  # 0 means none
    for s in range(len(adj)):
        if colour[s]:
            continue
        colour[s] = 1 #@0
        queue = deque([s]) #@0
        while queue: #@1
            u = queue.popleft() #@2
            for v in adj[u]: #@3
                if colour[v] == 0: #@4
                    colour[v] = 3 - colour[u] #@4
                    queue.append(v) #@4
                elif colour[v] == colour[u]: #@5
                    return False #@5
    return True #@6`,

  "bridges": String.raw`num = {}
low = {}
bridges = []
cut_nodes = set()


# first call: parent is -1
def dfs(adj, u, parent): #@0
    num[u] = low[u] = len(num) + 1 #@1
    children = 0
    for v in adj[u]: #@2
        if v == parent:
            continue
        if v not in num: #@3
            children += 1
            dfs(adj, v, u) #@4
            low[u] = min(low[u], low[v]) #@4
            if low[v] > num[u]: #@5
                bridges.append((u, v)) #@5
            if parent != -1 and low[v] >= num[u]: #@6
                cut_nodes.add(u) #@6
        else: #@7
            low[u] = min(low[u], num[v]) #@8
    if parent == -1 and children > 1: #@6
        cut_nodes.add(u) #@6`,

  "scc": String.raw`# adj has the arrows, back has the same arrows turned around
def find_groups(adj, back):
    n = len(adj)
    seen = set()
    finish = []
    group = [0] * n

    def visit(u):
        seen.add(u) #@0
        for v in adj[u]: #@0
            if v not in seen: #@0
                visit(v) #@0
        finish.append(u) #@0

    def collect(u, number):
        group[u] = number #@4
        for v in back[u]: #@4
            if group[v] == 0: #@4
                collect(v, number) #@4

    for u in range(n): #@0
        if u not in seen: #@0
            visit(u) #@0
    groups = 0
    for u in reversed(finish): #@1,2
        if group[u] == 0: #@3
            groups += 1 #@3
            collect(u, groups) #@3
    return group`,

  "matching": String.raw`# adj[u] holds the right nodes that u may pair with
def max_matching(adj, right_count):
    match = [-1] * right_count

    def try_pair(u, seen): #@2
        for v in adj[u]: #@3
            if v in seen:
                continue
            seen.add(v)
            if match[v] == -1 or try_pair(match[v], seen): #@4
                match[v] = u #@5
                return True #@5
        return False #@6

    pairs = 0
    for u in range(len(adj)): #@0
        if try_pair(u, set()): #@1
            pairs += 1 #@1
    return pairs`,

  "dijkstra": String.raw`import math


# weight[u][v] is the edge length, 0 means no edge
def dijkstra(weight, start):
    n = len(weight)
    dist = [math.inf] * n #@0
    dist[start] = 0 #@0
    came_from = [None] * n
    unfinished = set(range(n))
    while unfinished: #@1
        u = min(unfinished, key=lambda x: dist[x]) #@2
        if dist[u] == math.inf:
            break
        unfinished.remove(u) #@3
        for v in range(n): #@4
            w = weight[u][v] #@4
            if w > 0 and dist[u] + w < dist[v]: #@5
                dist[v] = dist[u] + w #@6
                came_from[v] = u #@6
    return dist`,

  "bellman-ford": String.raw`import math


# each edge is (u, v, w)
def bellman_ford(n, edges, start):
    dist = [math.inf] * n #@0
    dist[start] = 0 #@0
    for _ in range(n - 1): #@1
        changed = False
        for u, v, w in edges: #@2
            if dist[u] + w < dist[v]: #@3
                dist[v] = dist[u] + w #@4
                changed = True
        if not changed: #@5
            break #@5
    for u, v, w in edges: #@6
        if dist[u] + w < dist[v]: #@6
            raise ValueError("negative cycle") #@6
    return dist`,

  "kruskal": String.raw`# each edge is (u, v, w)
def kruskal(n, edges):
    parent = list(range(n))

    def find(x):
        if parent[x] != x:
            parent[x] = find(parent[x])
        return parent[x]

    total = 0
    for u, v, w in sorted(edges, key=lambda e: e[2]): #@0,1
        ru, rv = find(u), find(v)
        if ru == rv: #@2
            continue #@4
        parent[ru] = rv #@3
        total += w #@3
    return total`,

  "prim": String.raw`# each edge is (u, v, w)
def prim(n, edges, start):
    tree = {start} #@0
    total = 0
    while True: #@1
        leaving = [e for e in edges if (e[0] in tree) != (e[1] in tree)] #@1
        if not leaving: #@1
            return total #@1
        u, v, w = min(leaving, key=lambda e: e[2]) #@2
        tree |= {u, v} #@3
        total += w #@3`,

  "max-flow": String.raw`from collections import deque


# room[u][v] is how much more can flow from u to v
def max_flow(room, s, t):
    n = len(room)
    total = 0 #@0
    while True: #@1
        came_from = {s: s}
        queue = deque([s])
        while queue and t not in came_from: #@1
            u = queue.popleft() #@1
            for v in range(n): #@1
                if v not in came_from and room[u][v] > 0: #@1
                    came_from[v] = u #@1
                    queue.append(v) #@1
        if t not in came_from: #@5
            return total #@5
        path = []
        v = t
        while v != s:
            path.append((came_from[v], v))
            v = came_from[v]
        extra = min(room[u][v] for u, v in path) #@2
        for u, v in path: #@3
            room[u][v] -= extra #@3
            room[v][u] += extra  # may be sent back later #@3
        total += extra #@4`,

  "suffix-array": String.raw`def suffix_array(text):
    s = text + "$"
    n = len(s)
    rank = [ord(c) for c in s] #@0
    sa = list(range(n)) #@0
    k = 1 #@1
    while True: #@1
        def pair(i): #@2
            return rank[i], rank[i + k] if i + k < n else -1 #@2

        sa.sort(key=pair) #@3
        new = [0] * n #@4
        for i in range(1, n): #@4
            same = pair(sa[i - 1]) == pair(sa[i]) #@4
            new[sa[i]] = new[sa[i - 1]] + (not same) #@4
        rank = new #@4
        if rank[sa[-1]] == n - 1: #@5
            return sa #@5
        k *= 2 #@1`,

  "suffix-tree": String.raw`class Node:
    def __init__(self, label):
        self.label = label  # letters on the edge above this node
        self.kids = {}


def build_suffix_tree(text):
    s = text + "$"
    root = Node("")
    for i in range(len(s)): #@0
        rest = s[i:] #@0
        node = root
        while rest[0] in node.kids: #@1
            kid = node.kids[rest[0]] #@1
            k = 0 #@1
            while k < len(kid.label) and kid.label[k] == rest[k]: #@1
                k += 1 #@1
            if k < len(kid.label): #@2
                mid = Node(kid.label[:k]) #@2
                node.kids[rest[0]] = mid #@2
                kid.label = kid.label[k:] #@2
                mid.kids[kid.label[0]] = kid #@2
                kid = mid #@2
            node = kid
            rest = rest[k:]
        node.kids[rest[0]] = Node(rest) #@3
    return root`,

  "polygon-area": String.raw`def area(p):
    total = 0 #@0
    for i in range(len(p)): #@1
        (ax, ay), (bx, by) = p[i], p[(i + 1) % len(p)] #@1
        total += ax * by - bx * ay #@2
    return abs(total) / 2 #@3


def is_convex(p): #@4
    n = len(p)
    turns = set()
    for i in range(n): #@4
        (ax, ay), (bx, by), (cx, cy) = p[i], p[(i + 1) % n], p[(i + 2) % n] #@4
        turn = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax) #@4
        if turn != 0: #@4
            turns.add(turn > 0) #@4
    return len(turns) < 2 #@4`,

  "point-in-polygon": String.raw`def is_inside(p, x, y):
    inside = False #@0
    n = len(p) #@1
    for i in range(n): #@2
        (ax, ay), (bx, by) = p[i], p[(i + 1) % n] #@2
        if (ay > y) != (by > y): #@3
            cross = ax + (bx - ax) * (y - ay) / (by - ay) #@3
            if x < cross: #@3
                inside = not inside #@3
    return inside #@4`,

  "convex-hull": String.raw`# > 0 means a, b, c turn left
def turn(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def half(points):
    hull = []
    for p in points: #@1
        while len(hull) >= 2 and turn(hull[-2], hull[-1], p) <= 0: #@2
            hull.pop() #@3
        hull.append(p) #@4,5
    return hull[:-1]


# needs at least 3 different points, not all on one line
def convex_hull(points):
    points = sorted(points) #@0
    return half(points) + half(points[::-1]) #@5`,

  "vertex-cover": String.raw`# each edge is (u, v)
def vertex_cover(n, edges):
    cover = [False] * n #@0
    for u, v in edges: #@1
        if not cover[u] and not cover[v]: #@1
            cover[u] = cover[v] = True #@2
    return cover #@3`,

  "steiner-tree": String.raw`# d[u][v] is the edge length, a very large number means no edge
# returns the total length of the paths that were joined
def steiner(d, terminals):
    n = len(d)
    for k in range(n): #@0
        for i in range(n): #@0
            for j in range(n): #@0
                d[i][j] = min(d[i][j], d[i][k] + d[k][j]) #@0
    tree = {terminals[0]} #@1
    missing = set(terminals) - tree
    total = 0
    while missing: #@2
        cost, new = min((d[a][b], b) for a in tree for b in missing) #@3
        tree.add(new) #@4
        missing.remove(new) #@4
        total += cost #@4
    return total`,

  "travelling-salesperson": String.raw`from math import dist


def short_tour(p):
    n = len(p)
    tour = [0] #@0
    missing = set(range(1, n))
    while missing: #@1
        here = p[tour[-1]] #@2
        near = min(missing, key=lambda c: dist(here, p[c])) #@2
        tour.append(near) #@2
        missing.remove(near)
    improved = True #@3
    while improved: #@4
        improved = False
        for i in range(n - 1):
            for j in range(i + 1, n):
                a, b = p[tour[i]], p[tour[i + 1]]
                c, d = p[tour[j]], p[tour[(j + 1) % n]]
                saved = dist(a, b) + dist(c, d) - dist(a, c) - dist(b, d) #@4
                if saved > 1e-9: #@4
                    tour[i + 1:j + 1] = tour[i + 1:j + 1][::-1] #@5
                    improved = True
    return tour`,

  "np-reductions": String.raw`from itertools import combinations


# adj[u][v] is True if there is an edge, s is a set of nodes
def is_independent(adj, s): #@0
    return not any(adj[u][v] for u, v in combinations(s, 2)) #@0


# the nodes outside s touch every edge exactly when s is independent
def rest_is_cover(adj, s): #@1
    return is_independent(adj, s) #@1


# s is a clique exactly when it is independent in the flipped graph
def is_clique(adj, s): #@3
    n = len(adj)
    flipped = [[u != v and not adj[u][v] for v in range(n)] for u in range(n)] #@2
    return is_independent(flipped, s) #@3`,

  "hash-linear": String.raw`EMPTY, DELETED = None, "deleted"
table = [EMPTY] * 11


def slot(x, i):
    home = x % 11 #@1
    return (home + i) % 11 #@2


def find(x): #@4
    for i in range(11): #@5
        s = slot(x, i) #@5
        if table[s] is EMPTY: #@6
            return -1 #@6
        if table[s] == x: #@6
            return s #@6
    return -1


def insert(x): #@0
    if find(x) != -1:
        return True
    for i in range(11): #@2
        s = slot(x, i) #@2
        if table[s] in (EMPTY, DELETED): #@3
            table[s] = x #@3
            return True
    return False  # no free slot


def remove(x): #@7
    s = find(x) #@8
    if s != -1: #@8
        table[s] = DELETED #@8`,

  "hash-quadratic": String.raw`EMPTY, DELETED = None, "deleted"
table = [EMPTY] * 11


def slot(x, i):
    home = x % 11 #@1
    return (home + i * i) % 11 #@2


def find(x): #@4
    for i in range(11): #@5
        s = slot(x, i) #@5
        if table[s] is EMPTY: #@6
            return -1 #@6
        if table[s] == x: #@6
            return s #@6
    return -1


def insert(x): #@0
    if find(x) != -1:
        return True
    for i in range(11): #@2
        s = slot(x, i) #@2
        if table[s] in (EMPTY, DELETED): #@3
            table[s] = x #@3
            return True
    return False  # no free slot


def remove(x): #@7
    s = find(x) #@8
    if s != -1: #@8
        table[s] = DELETED #@8`,

  "hash-double": String.raw`EMPTY, DELETED = None, "deleted"
table = [EMPTY] * 11


def slot(x, i):
    home = x % 11 #@1
    return (home + i * (7 - x % 7)) % 11 #@2


def find(x): #@4
    for i in range(11): #@5
        s = slot(x, i) #@5
        if table[s] is EMPTY: #@6
            return -1 #@6
        if table[s] == x: #@6
            return s #@6
    return -1


def insert(x): #@0
    if find(x) != -1:
        return True
    for i in range(11): #@2
        s = slot(x, i) #@2
        if table[s] in (EMPTY, DELETED): #@3
            table[s] = x #@3
            return True
    return False  # no free slot


def remove(x): #@7
    s = find(x) #@8
    if s != -1: #@8
        table[s] = DELETED #@8`,
};
