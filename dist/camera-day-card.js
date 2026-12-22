var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i7 = decorators.length - 1, decorator; i7 >= 0; i7--)
    if (decorator = decorators[i7])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t4, e6, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t4, this.t = e6;
  }
  get styleSheet() {
    let t4 = this.o;
    const s4 = this.t;
    if (e && void 0 === t4) {
      const e6 = void 0 !== s4 && 1 === s4.length;
      e6 && (t4 = o.get(s4)), void 0 === t4 && ((this.o = t4 = new CSSStyleSheet()).replaceSync(this.cssText), e6 && o.set(s4, t4));
    }
    return t4;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t4) => new n("string" == typeof t4 ? t4 : t4 + "", void 0, s);
var i = (t4, ...e6) => {
  const o6 = 1 === t4.length ? t4[0] : e6.reduce((e7, s4, o7) => e7 + ((t5) => {
    if (true === t5._$cssResult$) return t5.cssText;
    if ("number" == typeof t5) return t5;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t5 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t4[o7 + 1], t4[0]);
  return new n(o6, t4, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t4) => t4 instanceof CSSStyleSheet ? t4 : t4.styleSheet);
  else for (const e6 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e6.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t4) => t4 : (t4) => t4 instanceof CSSStyleSheet ? ((t5) => {
  let e6 = "";
  for (const s4 of t5.cssRules) e6 += s4.cssText;
  return r(e6);
})(t4) : t4;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t4, s4) => t4;
var u = { toAttribute(t4, s4) {
  switch (s4) {
    case Boolean:
      t4 = t4 ? l : null;
      break;
    case Object:
    case Array:
      t4 = null == t4 ? t4 : JSON.stringify(t4);
  }
  return t4;
}, fromAttribute(t4, s4) {
  let i7 = t4;
  switch (s4) {
    case Boolean:
      i7 = null !== t4;
      break;
    case Number:
      i7 = null === t4 ? null : Number(t4);
      break;
    case Object:
    case Array:
      try {
        i7 = JSON.parse(t4);
      } catch (t5) {
        i7 = null;
      }
  }
  return i7;
} };
var f = (t4, s4) => !i2(t4, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t4) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t4);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t4, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t4) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t4, s4), !s4.noAccessor) {
      const i7 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t4, i7, s4);
      void 0 !== h3 && e2(this.prototype, t4, h3);
    }
  }
  static getPropertyDescriptor(t4, s4, i7) {
    const { get: e6, set: r6 } = h(this.prototype, t4) ?? { get() {
      return this[s4];
    }, set(t5) {
      this[s4] = t5;
    } };
    return { get: e6, set(s5) {
      const h3 = e6?.call(this);
      r6?.call(this, s5), this.requestUpdate(t4, h3, i7);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t4) {
    return this.elementProperties.get(t4) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t4 = n2(this);
    t4.finalize(), void 0 !== t4.l && (this.l = [...t4.l]), this.elementProperties = new Map(t4.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t5 = this.properties, s4 = [...r2(t5), ...o2(t5)];
      for (const i7 of s4) this.createProperty(i7, t5[i7]);
    }
    const t4 = this[Symbol.metadata];
    if (null !== t4) {
      const s4 = litPropertyMetadata.get(t4);
      if (void 0 !== s4) for (const [t5, i7] of s4) this.elementProperties.set(t5, i7);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t5, s4] of this.elementProperties) {
      const i7 = this._$Eu(t5, s4);
      void 0 !== i7 && this._$Eh.set(i7, t5);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i7 = [];
    if (Array.isArray(s4)) {
      const e6 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e6) i7.unshift(c(s5));
    } else void 0 !== s4 && i7.push(c(s4));
    return i7;
  }
  static _$Eu(t4, s4) {
    const i7 = s4.attribute;
    return false === i7 ? void 0 : "string" == typeof i7 ? i7 : "string" == typeof t4 ? t4.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t4) => this.enableUpdating = t4), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t4) => t4(this));
  }
  addController(t4) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t4), void 0 !== this.renderRoot && this.isConnected && t4.hostConnected?.();
  }
  removeController(t4) {
    this._$EO?.delete(t4);
  }
  _$E_() {
    const t4 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i7 of s4.keys()) this.hasOwnProperty(i7) && (t4.set(i7, this[i7]), delete this[i7]);
    t4.size > 0 && (this._$Ep = t4);
  }
  createRenderRoot() {
    const t4 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t4, this.constructor.elementStyles), t4;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t4) => t4.hostConnected?.());
  }
  enableUpdating(t4) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t4) => t4.hostDisconnected?.());
  }
  attributeChangedCallback(t4, s4, i7) {
    this._$AK(t4, i7);
  }
  _$ET(t4, s4) {
    const i7 = this.constructor.elementProperties.get(t4), e6 = this.constructor._$Eu(t4, i7);
    if (void 0 !== e6 && true === i7.reflect) {
      const h3 = (void 0 !== i7.converter?.toAttribute ? i7.converter : u).toAttribute(s4, i7.type);
      this._$Em = t4, null == h3 ? this.removeAttribute(e6) : this.setAttribute(e6, h3), this._$Em = null;
    }
  }
  _$AK(t4, s4) {
    const i7 = this.constructor, e6 = i7._$Eh.get(t4);
    if (void 0 !== e6 && this._$Em !== e6) {
      const t5 = i7.getPropertyOptions(e6), h3 = "function" == typeof t5.converter ? { fromAttribute: t5.converter } : void 0 !== t5.converter?.fromAttribute ? t5.converter : u;
      this._$Em = e6;
      const r6 = h3.fromAttribute(s4, t5.type);
      this[e6] = r6 ?? this._$Ej?.get(e6) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t4, s4, i7, e6 = false, h3) {
    if (void 0 !== t4) {
      const r6 = this.constructor;
      if (false === e6 && (h3 = this[t4]), i7 ?? (i7 = r6.getPropertyOptions(t4)), !((i7.hasChanged ?? f)(h3, s4) || i7.useDefault && i7.reflect && h3 === this._$Ej?.get(t4) && !this.hasAttribute(r6._$Eu(t4, i7)))) return;
      this.C(t4, s4, i7);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t4, s4, { useDefault: i7, reflect: e6, wrapped: h3 }, r6) {
    i7 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t4) && (this._$Ej.set(t4, r6 ?? s4 ?? this[t4]), true !== h3 || void 0 !== r6) || (this._$AL.has(t4) || (this.hasUpdated || i7 || (s4 = void 0), this._$AL.set(t4, s4)), true === e6 && this._$Em !== t4 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t4));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t5) {
      Promise.reject(t5);
    }
    const t4 = this.scheduleUpdate();
    return null != t4 && await t4, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t6, s5] of this._$Ep) this[t6] = s5;
        this._$Ep = void 0;
      }
      const t5 = this.constructor.elementProperties;
      if (t5.size > 0) for (const [s5, i7] of t5) {
        const { wrapped: t6 } = i7, e6 = this[s5];
        true !== t6 || this._$AL.has(s5) || void 0 === e6 || this.C(s5, void 0, i7, e6);
      }
    }
    let t4 = false;
    const s4 = this._$AL;
    try {
      t4 = this.shouldUpdate(s4), t4 ? (this.willUpdate(s4), this._$EO?.forEach((t5) => t5.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t4 = false, this._$EM(), s5;
    }
    t4 && this._$AE(s4);
  }
  willUpdate(t4) {
  }
  _$AE(t4) {
    this._$EO?.forEach((t5) => t5.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t4)), this.updated(t4);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t4) {
    return true;
  }
  update(t4) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t5) => this._$ET(t5, this[t5]))), this._$EM();
  }
  updated(t4) {
  }
  firstUpdated(t4) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t4) => t4;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t4) => t4 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t4) => null === t4 || "object" != typeof t4 && "function" != typeof t4;
var u2 = Array.isArray;
var d2 = (t4) => u2(t4) || "function" == typeof t4?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t4) => (i7, ...s4) => ({ _$litType$: t4, strings: i7, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t4, i7) {
  if (!u2(t4) || !t4.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i7) : i7;
}
var N = (t4, i7) => {
  const s4 = t4.length - 1, e6 = [];
  let n5, l3 = 2 === i7 ? "<svg>" : 3 === i7 ? "<math>" : "", c4 = v;
  for (let i8 = 0; i8 < s4; i8++) {
    const s5 = t4[i8];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t4[i8 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e6.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i8 : x2);
  }
  return [V(t4, l3 + (t4[s4] || "<?>") + (2 === i7 ? "</svg>" : 3 === i7 ? "</math>" : "")), e6];
};
var S2 = class _S {
  constructor({ strings: t4, _$litType$: i7 }, e6) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t4.length - 1, d3 = this.parts, [f3, v2] = N(t4, i7);
    if (this.el = _S.createElement(f3, e6), P.currentNode = this.el.content, 2 === i7 || 3 === i7) {
      const t5 = this.el.content.firstChild;
      t5.replaceWith(...t5.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t5 of r6.getAttributeNames()) if (t5.endsWith(h2)) {
          const i8 = v2[a3++], s4 = r6.getAttribute(t5).split(o3), e7 = /([.?@])?(.*)/.exec(i8);
          d3.push({ type: 1, index: l3, name: e7[2], strings: s4, ctor: "." === e7[1] ? I : "?" === e7[1] ? L : "@" === e7[1] ? z : H }), r6.removeAttribute(t5);
        } else t5.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t5));
        if (y2.test(r6.tagName)) {
          const t5 = r6.textContent.split(o3), i8 = t5.length - 1;
          if (i8 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i8; s4++) r6.append(t5[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t5[i8], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t5 = -1;
        for (; -1 !== (t5 = r6.data.indexOf(o3, t5 + 1)); ) d3.push({ type: 7, index: l3 }), t5 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t4, i7) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t4, s4;
  }
};
function M(t4, i7, s4 = t4, e6) {
  if (i7 === E) return i7;
  let h3 = void 0 !== e6 ? s4._$Co?.[e6] : s4._$Cl;
  const o6 = a2(i7) ? void 0 : i7._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t4), h3._$AT(t4, s4, e6)), void 0 !== e6 ? (s4._$Co ?? (s4._$Co = []))[e6] = h3 : s4._$Cl = h3), void 0 !== h3 && (i7 = M(t4, h3._$AS(t4, i7.values), h3, e6)), i7;
}
var R = class {
  constructor(t4, i7) {
    this._$AV = [], this._$AN = void 0, this._$AD = t4, this._$AM = i7;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t4) {
    const { el: { content: i7 }, parts: s4 } = this._$AD, e6 = (t4?.creationScope ?? l2).importNode(i7, true);
    P.currentNode = e6;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i8;
        2 === r6.type ? i8 = new k(h3, h3.nextSibling, this, t4) : 1 === r6.type ? i8 = new r6.ctor(h3, r6.name, r6.strings, this, t4) : 6 === r6.type && (i8 = new Z(h3, this, t4)), this._$AV.push(i8), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e6;
  }
  p(t4) {
    let i7 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t4, s4, i7), i7 += s4.strings.length - 2) : s4._$AI(t4[i7])), i7++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t4, i7, s4, e6) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t4, this._$AB = i7, this._$AM = s4, this.options = e6, this._$Cv = e6?.isConnected ?? true;
  }
  get parentNode() {
    let t4 = this._$AA.parentNode;
    const i7 = this._$AM;
    return void 0 !== i7 && 11 === t4?.nodeType && (t4 = i7.parentNode), t4;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t4, i7 = this) {
    t4 = M(this, t4, i7), a2(t4) ? t4 === A || null == t4 || "" === t4 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t4 !== this._$AH && t4 !== E && this._(t4) : void 0 !== t4._$litType$ ? this.$(t4) : void 0 !== t4.nodeType ? this.T(t4) : d2(t4) ? this.k(t4) : this._(t4);
  }
  O(t4) {
    return this._$AA.parentNode.insertBefore(t4, this._$AB);
  }
  T(t4) {
    this._$AH !== t4 && (this._$AR(), this._$AH = this.O(t4));
  }
  _(t4) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t4 : this.T(l2.createTextNode(t4)), this._$AH = t4;
  }
  $(t4) {
    const { values: i7, _$litType$: s4 } = t4, e6 = "number" == typeof s4 ? this._$AC(t4) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e6) this._$AH.p(i7);
    else {
      const t5 = new R(e6, this), s5 = t5.u(this.options);
      t5.p(i7), this.T(s5), this._$AH = t5;
    }
  }
  _$AC(t4) {
    let i7 = C.get(t4.strings);
    return void 0 === i7 && C.set(t4.strings, i7 = new S2(t4)), i7;
  }
  k(t4) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i7 = this._$AH;
    let s4, e6 = 0;
    for (const h3 of t4) e6 === i7.length ? i7.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i7[e6], s4._$AI(h3), e6++;
    e6 < i7.length && (this._$AR(s4 && s4._$AB.nextSibling, e6), i7.length = e6);
  }
  _$AR(t4 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t4 !== this._$AB; ) {
      const s5 = i3(t4).nextSibling;
      i3(t4).remove(), t4 = s5;
    }
  }
  setConnected(t4) {
    void 0 === this._$AM && (this._$Cv = t4, this._$AP?.(t4));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t4, i7, s4, e6, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t4, this.name = i7, this._$AM = e6, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t4, i7 = this, s4, e6) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t4 = M(this, t4, i7, 0), o6 = !a2(t4) || t4 !== this._$AH && t4 !== E, o6 && (this._$AH = t4);
    else {
      const e7 = t4;
      let n5, r6;
      for (t4 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e7[s4 + n5], i7, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t4 = A : t4 !== A && (t4 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e6 && this.j(t4);
  }
  j(t4) {
    t4 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t4 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t4) {
    this.element[this.name] = t4 === A ? void 0 : t4;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t4) {
    this.element.toggleAttribute(this.name, !!t4 && t4 !== A);
  }
};
var z = class extends H {
  constructor(t4, i7, s4, e6, h3) {
    super(t4, i7, s4, e6, h3), this.type = 5;
  }
  _$AI(t4, i7 = this) {
    if ((t4 = M(this, t4, i7, 0) ?? A) === E) return;
    const s4 = this._$AH, e6 = t4 === A && s4 !== A || t4.capture !== s4.capture || t4.once !== s4.once || t4.passive !== s4.passive, h3 = t4 !== A && (s4 === A || e6);
    e6 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t4), this._$AH = t4;
  }
  handleEvent(t4) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t4) : this._$AH.handleEvent(t4);
  }
};
var Z = class {
  constructor(t4, i7, s4) {
    this.element = t4, this.type = 6, this._$AN = void 0, this._$AM = i7, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t4) {
    M(this, t4);
  }
};
var j = { M: h2, P: o3, A: n3, C: 1, L: N, R, D: d2, V: M, I: k, H, N: L, U: z, B: I, F: Z };
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t4, i7, s4) => {
  const e6 = s4?.renderBefore ?? i7;
  let h3 = e6._$litPart$;
  if (void 0 === h3) {
    const t5 = s4?.renderBefore ?? null;
    e6._$litPart$ = h3 = new k(i7.insertBefore(c3(), t5), t5, void 0, s4 ?? {});
  }
  return h3._$AI(t4), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t4 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t4.firstChild), t4;
  }
  update(t4) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t4), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t4 = o5, e6, r6) => {
  const { kind: n5, metadata: i7 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i7);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i7, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t4 = Object.create(t4)).wrapped = true), s4.set(r6.name, t4), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e6.get.call(this);
      e6.set.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    }, init(e7) {
      return void 0 !== e7 && this.C(o6, void 0, t4, e7), e7;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e6.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t4) {
  return (e6, o6) => "object" == typeof o6 ? r4(t4, e6, o6) : ((t5, e7, o7) => {
    const r6 = e7.hasOwnProperty(o7);
    return e7.constructor.createProperty(o7, t5), r6 ? Object.getOwnPropertyDescriptor(e7, o7) : void 0;
  })(t4, e6, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// node_modules/lit-html/directive.js
var e5 = (t4) => (...e6) => ({ _$litDirective$: t4, values: e6 });
var i5 = class {
  constructor(t4) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t4, e6, i7) {
    this._$Ct = t4, this._$AM = e6, this._$Ci = i7;
  }
  _$AS(t4, e6) {
    return this.update(t4, e6);
  }
  update(t4, e6) {
    return this.render(...e6);
  }
};

// node_modules/lit-html/directive-helpers.js
var { I: t3 } = j;
var m2 = {};
var p3 = (o6, t4 = m2) => o6._$AH = t4;

// node_modules/lit-html/directives/keyed.js
var i6 = e5(class extends i5 {
  constructor() {
    super(...arguments), this.key = A;
  }
  render(r6, t4) {
    return this.key = r6, t4;
  }
  update(r6, [t4, e6]) {
    return t4 !== this.key && (p3(r6), this.key = t4), e6;
  }
});

// src/day.ts
var VISIT_GAP = 10 * 60;
var LEAVING = { before: 15 * 60, after: 2 * 60 };
var COMING = { before: 5 * 60, after: 10 * 60 };
var OUTAGE_GAP = 10 * 60;
var OUTAGE_LEAST = 3 * 60;
function dayStart(now, back) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - back).getTime() / 1e3;
}
function clock(time) {
  const date = new Date(time * 1e3);
  return `${date.getHours()}.${String(date.getMinutes()).padStart(2, "0")}`;
}
function dayName(now, back) {
  if (back === 0) return "T\xE4n\xE4\xE4n";
  if (back === 1) return "Eilen";
  const date = new Date(dayStart(now, back) * 1e3);
  return `${["su", "ma", "ti", "ke", "to", "pe", "la"][date.getDay()]} ${date.getDate()}.${date.getMonth() + 1}.`;
}
function kindOf({ severity, data }) {
  if (severity === "alert" && data.objects?.includes("person")) return "person";
  if (severity === "alert" && data.objects?.includes("car")) return "car";
  return data.audio?.includes("bark") ? "bark" : void 0;
}
function known(states) {
  return states.filter(({ s: s4 }) => s4 !== "unknown" && s4 !== "unavailable");
}
var timeOf = (state) => state.lc ?? state.lu;
function movesOf(people) {
  return Object.entries(people).flatMap(
    ([person, states]) => known(states).flatMap((state, index, all) => {
      const home = state.s === "home";
      return index > 0 && home !== (all[index - 1].s === "home") ? [{ person, at: timeOf(state), home }] : [];
    })
  );
}
function near(move, start, end) {
  const { before, after } = move.home ? COMING : LEAVING;
  return end >= move.at - before && start <= move.at + after;
}
function visitsOf(reviews, moves, away, now) {
  const visits = [];
  const last = /* @__PURE__ */ new Map();
  for (const review of [...reviews].sort((a3, b3) => a3.start_time - b3.start_time)) {
    const kind = kindOf(review);
    if (!kind) continue;
    const series = `${kind} ${review.camera}`;
    const end = review.end_time ?? now;
    const open = last.get(series);
    if (open && review.start_time - open.end < VISIT_GAP) {
      open.end = Math.max(open.end, end);
      open.reviews.push(review);
      continue;
    }
    const visit = { key: review.id, kind, camera: review.camera, start: review.start_time, end, reviews: [review], moves: [] };
    last.set(series, visit);
    visits.push(visit);
  }
  for (const visit of visits) {
    if (visit.kind !== "person" || away.has(visit.camera)) continue;
    const nearest = /* @__PURE__ */ new Map();
    for (const move of moves.filter((move2) => near(move2, visit.start, visit.end))) {
      const other = nearest.get(move.person);
      if (!other || Math.abs(move.at - visit.start) < Math.abs(other.at - visit.start)) nearest.set(move.person, move);
    }
    visit.moves = [...nearest.values()];
    if (visit.moves.length) visit.kind = "own";
  }
  return visits.sort((a3, b3) => b3.start - a3.start);
}
function together(histories, test, from, to) {
  const times = [.../* @__PURE__ */ new Set([from, ...histories.flat().map(timeOf)])].filter((time) => time >= from && time < to).sort((a3, b3) => a3 - b3);
  const spans = [];
  times.forEach((time, index) => {
    const all = histories.length > 0 && histories.every((states) => test(states.filter((state) => timeOf(state) <= time).at(-1)?.s ?? ""));
    if (!all) return;
    const end = times[index + 1] ?? to;
    const last = spans.at(-1);
    if (last?.[1] === time) last[1] = end;
    else spans.push([time, end]);
  });
  return spans;
}
function emptyHome(people, from, to) {
  return together(people.map(known), (state) => state !== "" && state !== "home", from, to);
}
function outagesOf(cameras, from, to) {
  const joined = [];
  for (const [start, end] of together(cameras, (state) => state === "unavailable", from, to)) {
    const last = joined.at(-1);
    if (last && start - last[1] < OUTAGE_GAP) last[1] = end;
    else joined.push([start, end]);
  }
  return joined.filter(([start, end]) => end - start >= OUTAGE_LEAST);
}
function bestObject(visit, objects) {
  const label = visit.kind === "own" ? "person" : visit.kind;
  const worth = ({ data }) => (data.top_score ?? 0) * Math.sqrt(data.box[2] * data.box[3]);
  return visit.reviews.flatMap(({ data }) => data.detections ?? []).flatMap((id) => objects.get(id) ?? []).filter((object) => object.label === label && object.has_snapshot && object.data.box).reduce((best, object) => best && worth(best) >= worth(object) ? best : object, void 0);
}
var PAGE = 9;
function pageOf(visits, page) {
  const rest = visits.slice(page * (PAGE - 1));
  return rest.length > PAGE ? { shown: rest.slice(0, PAGE - 1), left: rest.slice(PAGE - 1) } : { shown: rest, left: [] };
}
var GRID = {
  1: [1, 1],
  2: [2, 1],
  3: [2, 2, 1, 2],
  4: [2, 2],
  5: [3, 2, 2, 1],
  6: [3, 2],
  7: [4, 2, 2, 1],
  8: [3, 3, 2, 1],
  9: [3, 3]
};
function aim(at, picture, box) {
  const over = picture - box;
  return over < 1 ? 50 : Math.max(0, Math.min(1, (at * picture - box / 2) / over)) * 100;
}

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookPills = /* @__PURE__ */ (() => i`
    .look-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
    }

    .look-pill {
        font: inherit;
        font-size: 12px;
        line-height: 18px;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-text-color);
        border-radius: 999px;
        padding: 3px 10px;
        white-space: nowrap;
        cursor: pointer;
    }

    .look-pill.on {
        border-color: var(--primary-color);
        color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 12%, transparent);
    }

    .look-pill:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
    }

    @media (hover: hover) {
        .look-pill:not(.on):hover {
            border-color: var(--secondary-text-color);
        }
    }
`)();
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}
function nothingToShow(icon, text, { middle = false, beside = false } = {}) {
  return message(`${middle ? "look-middle" : ""} ${middle && beside ? "look-beside" : ""}`.trim(), icon, text, []);
}

// src/camera-day-card.ts
var ROW_PX = 56;
var ROW_GAP_PX = 8;
var ROWS = { least: 6, usual: 7, most: 12 };
var DAYS = 14;
var REFRESH_MS = 6e4;
var SIGNED_S = 24 * 3600;
var MARGIN_S = 15 * 60;
var PICTURE_PX = 480;
var KINDS = [
  { kind: "person", name: "Ihmiset", none: "Ei ihmisi\xE4" },
  { kind: "own", name: "Omat", none: "Ei omia tuloja tai l\xE4ht\xF6j\xE4" },
  { kind: "car", name: "Autot", none: "Ei autoja" },
  { kind: "bark", name: "Haukut", none: "Ei haukkua" }
];
var CameraDayCard = class extends i4 {
  constructor() {
    super(...arguments);
    this.back = 0;
    this.kind = "person";
    this.page = 0;
    this.failed = false;
    this.signed = /* @__PURE__ */ new Map();
    this.broken = /* @__PURE__ */ new Set();
    this.signing = /* @__PURE__ */ new Set();
    this.asked = 0;
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.aimAll());
    /** A past day doesn't change, so only today is asked for again. */
    this.refresh = () => {
      if (document.visibilityState === "visible" && this.hass && this.config && (this.back === 0 || this.failed)) void this.load();
    };
    /** Home Assistant forgets the addresses it has signed when it restarts. */
    this.reconnected = () => {
      this.signed = /* @__PURE__ */ new Map();
      this.signing.clear();
      this.broken = /* @__PURE__ */ new Set();
      void this.load();
    };
    this.sweeping = {
      // A mouse sweeps without a button down. What a press ends on stays enlarged, as a lifted finger has no place to be.
      move: (event) => this.sweep(event),
      up: (event) => {
        this.sweep(event);
        if (this.swept) this.open = this.swept;
      },
      end: () => this.swept = void 0
    };
  }
  setConfig(config) {
    if (!Array.isArray(config.lanes) || !config.lanes.length || config.lanes.some((lane) => !lane?.name || !lane.cameras)) {
      throw new Error("Asetus lanes on luettelo, jonka jokaisella rivill\xE4 on name ja cameras.");
    }
    const { rows } = config;
    if (rows != null && !(Number.isInteger(rows) && rows >= ROWS.least && rows <= ROWS.most)) {
      throw new Error(`Asetus rows on kokonaisluku ${ROWS.least}\u2013${ROWS.most}.`);
    }
    this.config = config;
    if (this.hass && this.isConnected) void this.load();
  }
  getCardSize() {
    return Math.ceil(this.height() / 50);
  }
  // Always a whole section, as the card has one layout
  getGridOptions() {
    return {
      columns: 12,
      min_columns: 12,
      max_columns: 12,
      rows: this.config?.rows ?? ROWS.usual,
      min_rows: ROWS.least,
      max_rows: ROWS.most
    };
  }
  height() {
    return (this.config?.rows ?? ROWS.usual) * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
  }
  connectedCallback() {
    super.connectedCallback();
    this.resizes?.observe(this);
    this.timer = window.setInterval(this.refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", this.refresh);
    if (this.hasUpdated && this.hass) this.start();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.resizes?.disconnect();
    window.clearInterval(this.timer);
    document.removeEventListener("visibilitychange", this.refresh);
    this.hass?.connection?.removeEventListener("ready", this.reconnected);
  }
  // The card reads nothing but names from the states, so the house's other changes don't draw it again.
  shouldUpdate(changed) {
    return !(changed.size === 1 && changed.has("hass") && changed.get("hass"));
  }
  willUpdate(changed) {
    if (changed.has("hass") && !changed.get("hass") && this.hass) this.start();
  }
  start() {
    this.hass.connection?.addEventListener("ready", this.reconnected);
    void this.load();
  }
  updated() {
    this.aimAll();
  }
  async load() {
    const { hass, config, back } = this;
    if (!hass || !config) return;
    const ask = ++this.asked;
    const start = dayStart(/* @__PURE__ */ new Date(), back);
    const end = dayStart(/* @__PURE__ */ new Date(), back - 1);
    const now = Date.now() / 1e3;
    const people = config.people ?? [];
    const cameras = config.lanes.flatMap((lane) => Object.keys(lane.cameras));
    const cameraEntity = (camera) => `camera.frigate_${camera}`;
    const instance = { instance_id: config.instance ?? "frigate" };
    try {
      const [reviews, objects, history] = await Promise.all([
        this.frigate({ type: "frigate/reviews/get", ...instance, cameras, after: start, before: end, limit: 1e3 }),
        // A tracked object can start before the review item it is in.
        this.frigate({
          type: "frigate/events/get",
          ...instance,
          cameras,
          labels: ["person", "car"],
          after: Math.floor(start - MARGIN_S),
          before: Math.ceil(end),
          limit: 1e3
        }),
        hass.callWS({
          type: "history/history_during_period",
          start_time: new Date((start - MARGIN_S) * 1e3).toISOString(),
          end_time: new Date(Math.min(end + MARGIN_S, now) * 1e3).toISOString(),
          entity_ids: [...people, ...cameras.map(cameraEntity)],
          minimal_response: true,
          no_attributes: true,
          significant_changes_only: false
        })
      ]);
      if (ask !== this.asked) return;
      const histories = (ids) => ids.map((id) => history[id] ?? []);
      const until = Math.min(end, now);
      const elsewhere = new Set(config.lanes.filter((lane) => lane.home === false).flatMap((lane) => Object.keys(lane.cameras)));
      const moves = movesOf(Object.fromEntries(people.map((person) => [person, history[person] ?? []])));
      this.day = {
        start,
        end,
        // The reviews that went on over midnight are in both days' answers, and belong to the day they started on.
        visits: visitsOf(
          reviews.filter((review) => review.start_time >= start),
          moves,
          elsewhere,
          now
        ),
        objects: new Map(objects.map((object) => [object.id, object])),
        empty: emptyHome(histories(people), start, until),
        outages: config.lanes.map((lane) => outagesOf(histories(Object.keys(lane.cameras).map(cameraEntity)), start, until))
      };
      this.failed = false;
      if (this.broken.size) this.broken = /* @__PURE__ */ new Set();
    } catch (error) {
      if (ask !== this.asked) return;
      console.warn("camera-day-card:", error);
      this.failed = true;
    }
  }
  /** The integration passes Frigate's answer on as text. */
  async frigate(message2) {
    const answer = await this.hass.callWS(message2);
    return typeof answer === "string" ? JSON.parse(answer) : answer;
  }
  /** The signed address of a picture, once Home Assistant has given it. */
  address(path) {
    const known2 = this.signed.get(path);
    if (known2 && Date.now() - known2.at < SIGNED_S / 2 * 1e3) return known2.url;
    if (this.hass && !this.signing.has(path)) {
      this.signing.add(path);
      this.hass.callWS({ type: "auth/sign_path", path, expires: SIGNED_S }).then(({ path: url }) => this.signed = new Map(this.signed).set(path, { url, at: Date.now() })).catch(() => this.broken = new Set(this.broken).add(path)).finally(() => this.signing.delete(path));
    }
    return known2?.url;
  }
  /**
   * A visit's picture, on the one it is of. Frigate keeps its snapshots for a shorter time than the visits, and the small
   * picture of the review item stands in for one that is gone.
   */
  picture(visit) {
    const base = `/api/frigate/${this.config.instance ?? "frigate"}`;
    const object = bestObject(visit, this.day.objects);
    const longest = visit.reviews.reduce((a3, b3) => (b3.end_time ?? 0) - b3.start_time > (a3.end_time ?? 0) - a3.start_time ? b3 : a3);
    const snapshot = object && `${base}/snapshot/${object.id}?crop=0&bbox=0&timestamp=0&height=${PICTURE_PX}`;
    const path = [snapshot, `${base}/clips/review/thumb-${longest.camera}-${longest.id}.webp`].find(
      (candidate) => candidate && !this.broken.has(candidate)
    );
    if (!path) return b2`<div class="gone"><ha-icon icon="mdi:image-off-outline"></ha-icon></div>`;
    const [left, top, width, height] = path === snapshot && object.data.box || [0, 0, 1, 1];
    const url = this.address(path);
    if (!url) return b2`<div class="gone"></div>`;
    return b2`${i6(
      path,
      b2`<img
                src=${url}
                alt=""
                data-x=${left + width / 2}
                data-y=${top + height / 2}
                @load=${(event) => this.aim(event.target)}
                @error=${() => this.broken = new Set(this.broken).add(path)}
            />`
    )}`;
  }
  aim(image) {
    const { clientWidth, clientHeight, naturalWidth, naturalHeight, dataset } = image;
    if (!naturalWidth || !clientWidth) return;
    const scale = Math.max(clientWidth / naturalWidth, clientHeight / naturalHeight);
    const x2 = aim(Number(dataset.x), naturalWidth * scale, clientWidth);
    const y3 = aim(Number(dataset.y), naturalHeight * scale, clientHeight);
    image.style.objectPosition = `${x2}% ${y3}%`;
  }
  aimAll() {
    this.renderRoot.querySelectorAll("img[data-x]").forEach((image) => this.aim(image));
  }
  step(by) {
    this.back -= by;
    this.day = void 0;
    this.failed = false;
    this.home();
    void this.load();
  }
  /** Back to the first pictures. */
  home() {
    this.page = 0;
    this.open = void 0;
    this.swept = void 0;
    this.lit = void 0;
  }
  choose(kind) {
    this.kind = kind;
    this.home();
  }
  of(kind) {
    return this.day?.visits.filter((visit) => visit.kind === kind) ?? [];
  }
  cameraName(camera) {
    return this.config.lanes.map((lane) => lane.cameras[camera]).find(Boolean) ?? camera;
  }
  isAlone(visit) {
    const elsewhere = this.config.lanes.some((lane) => lane.home === false && visit.camera in lane.cameras);
    return visit.kind === "person" && !elsewhere && this.day.empty.some(([from, to]) => visit.start >= from && visit.start < to);
  }
  /** The visits marked on the lanes: the chosen kind's, and among the people the household's own too. */
  marked() {
    return this.kind === "person" ? [...this.of("person"), ...this.of("own")] : this.of(this.kind);
  }
  /** The marked visit nearest the pointer. */
  sweep(event) {
    const day = this.day;
    const track = this.renderRoot.querySelector(".track")?.getBoundingClientRect();
    if (!day || !track) return;
    const visits = this.marked();
    const at = day.start + (event.clientX - track.left) / track.width * (day.end - day.start);
    const gap = (visit) => Math.abs(visit.start - at);
    this.swept = visits.length ? visits.reduce((a3, b3) => gap(b3) < gap(a3) ? b3 : a3).key : void 0;
  }
  render() {
    const { config, day } = this;
    if (!config || !this.hass) return A;
    const title = config.title ?? "Kamerat";
    const last = Math.max(1, config.days ?? DAYS) - 1;
    const height = this.layout === "grid" ? "100%" : `${this.height()}px`;
    const arrow = (by, icon, label, disabled) => b2`<button class="round" ?disabled=${disabled} aria-label=${label} title=${label} @click=${() => this.step(by)}>
                <ha-icon icon=${icon}></ha-icon>
            </button>`;
    return b2`<ha-card style="height: ${height}">
            <div class="look-header">
                <span class="look-disc"><ha-icon icon=${config.icon ?? "mdi:cctv"}></ha-icon></span>
                <span class="look-title" title=${title}>${title}</span>
                <div class="stepper">
                    ${arrow(-1, "mdi:chevron-left", "Edellinen p\xE4iv\xE4", this.back >= last)}
                    <span class="date">${dayName(/* @__PURE__ */ new Date(), this.back)}</span>
                    ${arrow(1, "mdi:chevron-right", "Seuraava p\xE4iv\xE4", this.back === 0)}
                </div>
            </div>
            <div class="stage">${day ? this.renderStage() : this.failed ? this.renderFailure() : A}</div>
            <div class="look-pills">
                ${KINDS.map(
      ({ kind, name }) => b2`<button
                            class="look-pill ${kind === this.kind ? "on" : ""}"
                            aria-pressed=${kind === this.kind ? "true" : "false"}
                            @click=${() => this.choose(kind)}
                        >
                            ${name}
                        </button>`
    )}
            </div>
            ${this.renderLanes()}
        </ha-card>`;
  }
  renderFailure() {
    return problem("unavailable", "Tiedot eiv\xE4t ole juuri nyt saatavilla");
  }
  renderStage() {
    const enlarged = this.day.visits.find((visit) => visit.key === (this.swept ?? this.open));
    if (enlarged) return this.renderEnlarged(enlarged);
    const visits = this.of(this.kind);
    if (!visits.length) return nothingToShow("mdi:check", KINDS.find(({ kind }) => kind === this.kind).none, { middle: true });
    return this.renderMosaic(visits);
  }
  renderEnlarged(visit) {
    const visits = this.of(visit.kind);
    const index = visits.indexOf(visit);
    const name = (person) => String(this.hass.states[person]?.attributes.friendly_name ?? person);
    const moves = visit.moves.map((move) => `${name(move.person)} ${move.home ? "tuli" : "l\xE4hti"}`).join(", ");
    const note = moves || (this.isAlone(visit) ? "Ket\xE4\xE4n ei kotona" : "");
    const go = (to, place, icon, label) => to ? b2`<button class="round over ${place}" aria-label=${label} title=${label} @click=${() => this.open = to.key}>
                      <ha-icon icon=${icon}></ha-icon>
                  </button>` : A;
    return b2`${this.picture(visit)}
            <div class="notes">
                <span class="plate">${clock(visit.start)} ${this.cameraName(visit.camera)}</span>
                ${note ? b2`<span class="plate ${moves ? "quiet" : "alone"}" title=${note}>${note}</span>` : A}
            </div>
            ${this.swept ? A : b2`${go(visits[index + 1], "earlier", "mdi:chevron-left", "Edellinen kuva")}
                          ${go(visits[index - 1], "later", "mdi:chevron-right", "Seuraava kuva")}
                          <button
                              class="round over corner"
                              aria-label="Kaikki kuvat"
                              title="Kaikki kuvat"
                              @click=${() => this.open = void 0}
                          >
                              <ha-icon icon="mdi:view-grid-outline"></ha-icon>
                          </button>`}`;
  }
  renderMosaic(visits) {
    const page = pageOf(visits, this.page).shown.length ? this.page : 0;
    const { shown, left } = pageOf(visits, page);
    const [columns, rows, wide = 1, high = 1] = GRID[shown.length + (left.length ? 1 : 0)];
    const named = new Set(visits.map((visit) => visit.camera)).size > 1;
    return b2`<div
                class="mosaic ${this.kind === "own" ? "faint" : ""}"
                style="grid-template-columns: repeat(${columns}, minmax(0, 1fr)); grid-template-rows: repeat(${rows}, minmax(0, 1fr))"
            >
                ${shown.map(
      (visit, index) => b2`<button
                            class="tile ${visit.key === this.lit ? "lit" : ""}"
                            style=${index === 0 ? `grid-column: span ${wide}; grid-row: span ${high}` : A}
                            aria-label="${this.cameraName(visit.camera)} ${clock(visit.start)}"
                            @pointerenter=${() => this.lit = visit.key}
                            @pointerleave=${() => this.lit = void 0}
                            @click=${() => this.open = visit.key}
                        >
                            ${this.picture(visit)}
                            <span class="plate ${this.isAlone(visit) ? "alone" : ""}"
                                >${clock(visit.start)}${named ? b2`<span class="camera"> ${this.cameraName(visit.camera)}</span>` : A}</span
                            >
                        </button>`
    )}
                ${left.length ? b2`<button class="tile rest" aria-label="Näytä ${left.length} muuta" @click=${() => this.page = page + 1}>
                              ${this.picture(left[0])}<span class="count">+${left.length}</span>
                          </button>` : A}
            </div>
            ${page ? b2`<button class="round over corner" aria-label="Uudemmat" title="Uudemmat" @click=${() => this.page = page - 1}>
                          <ha-icon icon="mdi:chevron-left"></ha-icon>
                      </button>` : A}`;
  }
  renderLanes() {
    const { day } = this;
    const { lanes } = this.config;
    const lit = this.swept ?? this.open ?? this.lit;
    const share = (time) => (time - day.start) / (day.end - day.start) * 100;
    const spans = (list, kind) => list.map(([from, to]) => b2`<i class=${kind} style="left: ${share(from)}%; width: ${share(to) - share(from)}%"></i>`);
    const marks = (visits) => visits.map(
      (visit) => b2`<i
                        class="mark ${visit.kind === this.kind ? "" : "dim"} ${visit.key === lit ? "lit" : ""}"
                        style="left: ${share(visit.start)}%"
                    ></i>`
    );
    const marked = this.marked();
    return b2`<div
            class="lanes"
            @pointerdown=${this.sweeping.move}
            @pointermove=${this.sweeping.move}
            @pointerup=${this.sweeping.up}
            @pointerleave=${this.sweeping.end}
            @pointercancel=${this.sweeping.end}
        >
            ${lanes.map(
      (lane, index) => b2`<span class="name" title=${lane.name}>${lane.name}</span>
                        <div class="track">
                            ${day ? b2`${lane.home === false ? A : spans(day.empty, "empty")}${spans(day.outages[index], "down")}${marks(
        marked.filter((visit) => visit.camera in lane.cameras)
      )}` : A}
                        </div>`
    )}
            <div class="axis">${[0, 6, 12, 18, 24].map((hour) => b2`<span style="left: ${hour / 24 * 100}%">${hour}</span>`)}</div>
            <div class="key"><span class="empty">Ketään ei kotona</span><span class="down">Kamera poissa</span></div>
        </div>`;
  }
};
CameraDayCard.styles = [
  lookHeader,
  lookPills,
  lookMessage,
  i`
            :host {
                display: block;
                height: 100%;
                container-type: inline-size;
                --plate: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
                --shade: color-mix(in srgb, var(--primary-color) 14%, transparent);
                --down: color-mix(in srgb, var(--error-color, #db4437) 45%, transparent);
            }

            ha-card {
                box-sizing: border-box;
                display: flex;
                flex-direction: column;
                gap: 8px;
                padding: 16px;
                overflow: hidden;
                color: var(--primary-text-color);
            }

            ha-card > * {
                flex: none;
            }

            @container (max-width: 399px) {
                ha-card {
                    padding: 12px;
                }
            }

            .stepper {
                flex: none;
                display: flex;
                align-items: center;
            }

            .date {
                min-width: 58px;
                text-align: center;
                font-size: 13px;
                line-height: 20px;
                white-space: nowrap;
            }

            .round {
                flex: none;
                display: flex;
                align-items: center;
                justify-content: center;
                width: 32px;
                height: 32px;
                padding: 0;
                border: 0;
                border-radius: 50%;
                line-height: 0;
                background: none;
                color: var(--secondary-text-color);
                cursor: pointer;
                --mdc-icon-size: 20px;
            }

            .round:disabled {
                opacity: 0.3;
                cursor: default;
            }

            .round:focus-visible,
            .tile:focus-visible {
                outline: 2px solid var(--primary-color);
                outline-offset: -2px;
            }

            .stage {
                flex: 1 1 0;
                min-height: 0;
                position: relative;
                display: flex;
                border-radius: 10px;
                overflow: hidden;
                background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            }

            .stage img {
                position: absolute;
                inset: 0;
                width: 100%;
                height: 100%;
                object-fit: cover;
            }

            .gone {
                position: absolute;
                inset: 0;
                display: grid;
                place-items: center;
                color: var(--secondary-text-color);
                --mdc-icon-size: 24px;
            }

            .plate {
                min-width: 0;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                font-size: 12px;
                line-height: 18px;
                padding: 1px 7px;
                border-radius: 6px;
                background: var(--plate);
                color: var(--primary-text-color);
            }

            .plate.quiet {
                color: var(--secondary-text-color);
            }

            .plate.alone {
                color: var(--warning-color, #ffa600);
            }

            .notes {
                position: absolute;
                inset: auto 6px 6px;
                display: flex;
                justify-content: space-between;
                gap: 6px;
                pointer-events: none;
            }

            .notes .plate:first-child {
                flex: none;
            }

            /* A button over a picture needs a ground of its own to be seen on it */
            .round.over {
                position: absolute;
                background: var(--plate);
                color: var(--primary-text-color);
            }

            .earlier,
            .later {
                top: calc(50% - 16px);
            }

            .earlier {
                left: 6px;
            }

            .later {
                right: 6px;
            }

            .corner {
                top: 6px;
                right: 6px;
            }

            .mosaic {
                flex: 1;
                display: grid;
                gap: 4px;
                min-width: 0;
            }

            .tile {
                position: relative;
                min-width: 0;
                min-height: 0;
                padding: 0;
                border: 0;
                border-radius: 8px;
                overflow: hidden;
                font: inherit;
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                cursor: pointer;
                container: tile / inline-size;
            }

            .tile .plate {
                position: absolute;
                left: 4px;
                bottom: 4px;
                max-width: calc(100% - 8px);
                box-sizing: border-box;
                font-size: 11px;
                line-height: 15px;
                padding: 1px 5px;
                border-radius: 5px;
            }

            /* A name cut to its first letters tells nothing, and the lanes tell the place too */
            @container tile (max-width: 90px) {
                .camera {
                    display: none;
                }
            }

            /* Over the picture, which would cover an inset shadow of the tile's own */
            .tile::after {
                content: "";
                position: absolute;
                inset: 0;
                border-radius: 8px;
            }

            .tile.lit::after {
                box-shadow: inset 0 0 0 2px var(--primary-text-color);
            }

            .faint img {
                filter: saturate(0.35) brightness(0.75);
            }

            .rest img {
                filter: brightness(0.4);
            }

            .count {
                position: absolute;
                inset: 0;
                display: grid;
                place-items: center;
                font-size: 20px;
                line-height: 24px;
                color: #fff;
            }

            .lanes {
                display: grid;
                grid-template-columns: fit-content(80px) minmax(0, 1fr);
                align-items: center;
                gap: 3px 8px;
                font-size: 12px;
                line-height: 14px;
                color: var(--secondary-text-color);
                cursor: ew-resize;
                touch-action: pan-y;
                user-select: none;
                -webkit-user-select: none;
            }

            .name {
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }

            .track {
                position: relative;
                box-sizing: border-box;
                height: 14px;
                border: 1px solid color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
                border-radius: 4px;
                overflow: hidden;
                background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            }

            .track i {
                position: absolute;
                top: 0;
                bottom: 0;
            }

            .track .empty,
            .key .empty::before {
                background: var(--shade);
            }

            .track .down,
            .key .down::before {
                background: repeating-linear-gradient(135deg, var(--down) 0 2px, transparent 2px 5px);
            }

            .track .mark {
                top: 1px;
                bottom: 1px;
                width: 4px;
                margin-left: -2px;
                border-radius: 2px;
                background: var(--primary-text-color);
            }

            .track .dim {
                top: 3px;
                bottom: 3px;
                background: color-mix(in srgb, var(--secondary-text-color) 60%, transparent);
            }

            .track .mark.lit {
                z-index: 1;
                top: 0;
                bottom: 0;
                width: 6px;
                margin-left: -3px;
                background: var(--primary-color);
            }

            .axis {
                grid-column: 2;
                position: relative;
                height: 14px;
                font-size: 10.5px;
            }

            .axis span {
                position: absolute;
                transform: translateX(-50%);
            }

            .axis span:first-child {
                transform: none;
            }

            .axis span:last-child {
                transform: translateX(-100%);
            }

            .key {
                grid-column: 1 / -1;
                display: flex;
                gap: 14px;
                font-size: 11px;
                white-space: nowrap;
            }

            .key span::before {
                content: "";
                display: inline-block;
                width: 14px;
                height: 8px;
                margin-inline-end: 5px;
                border-radius: 2px;
                box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
            }

            @media (hover: hover) {
                .round:hover:not(:disabled) {
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }

                .round.over:hover {
                    background: var(--card-background-color, #fff);
                }

                .tile:hover::after {
                    box-shadow: inset 0 0 0 2px var(--primary-text-color);
                }
            }
        `
];
__decorateClass([
  n4({ attribute: false })
], CameraDayCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], CameraDayCard.prototype, "layout", 2);
__decorateClass([
  r5()
], CameraDayCard.prototype, "config", 2);
__decorateClass([
  r5()
], CameraDayCard.prototype, "back", 2);
__decorateClass([
  r5()
], CameraDayCard.prototype, "kind", 2);
__decorateClass([
  r5()
], CameraDayCard.prototype, "page", 2);
__decorateClass([
  r5()
], CameraDayCard.prototype, "open", 2);
__decorateClass([
  r5()
], CameraDayCard.prototype, "swept", 2);
__decorateClass([
  r5()
], CameraDayCard.prototype, "lit", 2);
__decorateClass([
  r5()
], CameraDayCard.prototype, "day", 2);
__decorateClass([
  r5()
], CameraDayCard.prototype, "failed", 2);
__decorateClass([
  r5()
], CameraDayCard.prototype, "signed", 2);
__decorateClass([
  r5()
], CameraDayCard.prototype, "broken", 2);
if (!customElements.get("camera-day-card")) {
  customElements.define("camera-day-card", CameraDayCard);
  console.info(`camera-day-card ${"1.0.0"}`);
}
export {
  CameraDayCard
};
