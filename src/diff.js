// Lists every difference between two networks, one entry per edit.
export function diff(before, after) {
  const out = [], old = new Map((before?.neurons ?? []).map((n) => [n.id, n]));
  const now = new Map(after.neurons.map((n) => [n.id, n]));
  const oldIn = before?.inputs ?? [];
  for (const i of after.inputs) if (!oldIn.includes(i)) out.push({ type: "input added", input: i });
  for (const i of oldIn) if (!after.inputs.includes(i)) out.push({ type: "input removed", input: i });
  for (const [id, o] of old) {
    if (now.has(id)) continue;
    out.push({ type: "neuron removed", neuron: id, act: o.act, bias: o.bias });
    for (const [from, w] of Object.entries(o.in)) out.push({ type: "connection removed", from, to: id, weight: w });
  }
  for (const [id, n] of now) {
    const o = old.get(id);
    if (!o) out.push({ type: "neuron added", neuron: id, act: n.act, bias: n.bias });
    else {
      if (o.act !== n.act) out.push({ type: "activation changed", neuron: id, old: o.act, new: n.act });
      if (o.bias !== n.bias) out.push({ type: "bias changed", neuron: id, old: o.bias, new: n.bias });
      for (const [from, w] of Object.entries(o.in)) if (!(from in n.in)) out.push({ type: "connection removed", from, to: id, weight: w });
    }
    for (const [from, w] of Object.entries(n.in)) {
      if (!o || !(from in o.in)) out.push({ type: "connection added", from, to: id, weight: w });
      else if (o.in[from] !== w) out.push({ type: "weight changed", from, to: id, old: o.in[from], new: w });
    }
  }
  return out;
}

export function describe(c) {
  switch (c.type) {
    case "input added": return `+ input ${c.input}`;
    case "input removed": return `− input ${c.input}`;
    case "neuron added": return `+ neuron ${c.neuron} (${c.act}, bias ${c.bias})`;
    case "neuron removed": return `− neuron ${c.neuron} (${c.act}, bias ${c.bias})`;
    case "connection added": return `+ connection ${c.from} → ${c.to} (weight ${c.weight})`;
    case "connection removed": return `− connection ${c.from} → ${c.to} (weight ${c.weight})`;
    case "weight changed": return `weight ${c.from} → ${c.to}: ${c.old} → ${c.new}`;
    case "bias changed": return `bias ${c.neuron}: ${c.old} → ${c.new}`;
    case "activation changed": return `activation ${c.neuron}: ${c.old} → ${c.new}`;
  }
}
