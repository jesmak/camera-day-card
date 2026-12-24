/*! camera-day-card 1.0.0 | MIT License */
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

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Camera day card",
    description: "What Frigate's cameras saw on a day, as pictures and on timelines",
    title: "Cameras",
    no_cameras: "Add the cameras in the card's settings",
    not_frigate: "The cameras chosen aren't from the Frigate integration",
    unavailable: "The data isn't available right now",
    wrong_option: "The option {option} has a value the card can't use"
  },
  card: {
    today: "Today",
    yesterday: "Yesterday",
    earlier_day: "Previous day",
    later_day: "Next day",
    earlier_picture: "Previous picture",
    later_picture: "Next picture",
    all_pictures: "All pictures",
    newer: "Newer",
    more: "Show {count} more",
    none: "Nothing seen",
    nothing_chosen: "Choose what to show",
    nobody_home: "Nobody home",
    offline: "Camera offline",
    came: "{name} came",
    left: "{name} left",
    timelines: "The day's timelines"
  },
  kinds: {
    person: "People",
    own: "Household",
    baby: "Babies",
    car: "Cars",
    truck: "Trucks",
    garbage_truck: "Garbage trucks",
    bus: "Buses",
    school_bus: "School buses",
    motorcycle: "Motorcycles",
    bicycle: "Bicycles",
    boat: "Boats",
    dog: "Dogs",
    cat: "Cats",
    bird: "Birds",
    horse: "Horses",
    cow: "Cows",
    sheep: "Sheep",
    goat: "Goats",
    deer: "Deer",
    bear: "Bears",
    fox: "Foxes",
    raccoon: "Raccoons",
    rabbit: "Rabbits",
    squirrel: "Squirrels",
    package: "Packages",
    robot_lawnmower: "Robot lawnmowers",
    bark: "Barking",
    speech: "Speech",
    yell: "Yelling",
    crying: "Crying",
    fire_alarm: "Fire alarm",
    smoke_detector: "Smoke alarm",
    car_alarm: "Car alarm",
    siren: "Sirens",
    glass: "Glass",
    doorbell: "Doorbell",
    knock: "Knocking"
  },
  editor: {
    title: "Title",
    title_helper: "Left empty, the title shown is {title}. If a space is set as its content, the title is hidden. With no title and no icon the header has only the day selection.",
    icon: "Icon",
    cameras: "Cameras",
    cameras_none: "No cameras",
    camera_add: "Add a camera",
    camera_new: "New camera",
    entity: "Camera",
    name: "Name",
    name_helper: "Left empty, the camera's own name is shown",
    timeline: "Timeline",
    timeline_helper: "Cameras with the same timeline name share one. Left empty, the camera has its own.",
    home: "At home",
    home_helper: "Turn this off for a camera that isn't at your home location. The household's comings and goings then aren't looked for in its pictures.",
    people: "The household",
    people_helper: "Someone seen when one of these people leaves or comes home is shown as the household",
    shown: "Details shown",
    part_days: "Day selection",
    part_kinds: "Type selection",
    part_timelines: "Timelines",
    days: "Days to look back",
    days_helper: "Today included. Frigate and Home Assistant's recorder both have to keep their data at least this long.",
    picture_rows: "Height of the pictures in rows",
    kinds: "Types",
    kinds_none: "Choose the cameras first",
    kinds_helper: "What Frigate tracks and listens for on the cameras chosen. The switch says whether a type is on when the card opens.",
    kinds_helper_fixed: "What Frigate tracks and listens for on the cameras chosen. The switch says whether a type is shown.",
    kind_shown: "Show {name}",
    kind_hidden: "Not in the type selection",
    color: "Colour",
    color_text: "Text colour",
    offered: "In the type selection",
    alerts_only: "Alerts only",
    alerts_only_helper: "Frigate's detections are left out",
    up: "Move up",
    down: "Move down",
    remove: "Remove"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "Kameroiden p\xE4iv\xE4kortti",
    description: "Mit\xE4 Frigaten kamerat n\xE4kiv\xE4t p\xE4iv\xE4n aikana, kuvina ja aikajanoilla",
    title: "Kamerat",
    no_cameras: "Lis\xE4\xE4 kamerat kortin asetuksista",
    not_frigate: "Valitut kamerat eiv\xE4t ole Frigate-integraatiosta",
    unavailable: "Tiedot eiv\xE4t ole juuri nyt saatavilla",
    wrong_option: "Asetuksen {option} arvo ei kelpaa"
  },
  card: {
    today: "T\xE4n\xE4\xE4n",
    yesterday: "Eilen",
    earlier_day: "Edellinen p\xE4iv\xE4",
    later_day: "Seuraava p\xE4iv\xE4",
    earlier_picture: "Edellinen kuva",
    later_picture: "Seuraava kuva",
    all_pictures: "Kaikki kuvat",
    newer: "Uudemmat",
    more: "N\xE4yt\xE4 {count} muuta",
    none: "Ei havaintoja",
    nothing_chosen: "Valitse, mit\xE4 n\xE4ytet\xE4\xE4n",
    nobody_home: "Ket\xE4\xE4n ei kotona",
    offline: "Kamera poissa",
    came: "{name} tuli",
    left: "{name} l\xE4hti",
    timelines: "P\xE4iv\xE4n aikajanat"
  },
  kinds: {
    person: "Ihmiset",
    own: "Omat",
    baby: "Vauvat",
    car: "Autot",
    truck: "Kuorma-autot",
    garbage_truck: "J\xE4teautot",
    bus: "Bussit",
    school_bus: "Koulubussit",
    motorcycle: "Moottoripy\xF6r\xE4t",
    bicycle: "Polkupy\xF6r\xE4t",
    boat: "Veneet",
    dog: "Koirat",
    cat: "Kissat",
    bird: "Linnut",
    horse: "Hevoset",
    cow: "Lehm\xE4t",
    sheep: "Lampaat",
    goat: "Vuohet",
    deer: "Peurat",
    bear: "Karhut",
    fox: "Ketut",
    raccoon: "Pesukarhut",
    rabbit: "J\xE4nikset",
    squirrel: "Oravat",
    package: "Paketit",
    robot_lawnmower: "Robottileikkurit",
    bark: "Haukunta",
    speech: "Puhe",
    yell: "Huudot",
    crying: "Itku",
    fire_alarm: "Paloh\xE4lytys",
    smoke_detector: "Palovaroitin",
    car_alarm: "Autoh\xE4lytin",
    siren: "Sireenit",
    glass: "Lasi",
    doorbell: "Ovikello",
    knock: "Koputus"
  },
  editor: {
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n {title}. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan. Ilman otsikkoa ja kuvaketta otsikkorivill\xE4 n\xE4kyy vain p\xE4iv\xE4n valinta.",
    icon: "Kuvake",
    cameras: "Kamerat",
    cameras_none: "Ei kameroita",
    camera_add: "Lis\xE4\xE4 kamera",
    camera_new: "Uusi kamera",
    entity: "Kamera",
    name: "Nimi",
    name_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 n\xE4ytet\xE4\xE4n kameran oma nimi",
    timeline: "Aikajana",
    timeline_helper: "Kamerat, joilla on sama aikajanan nimi, ovat samalla aikajanalla. Tyhj\xE4ksi j\xE4tettyn\xE4 kameralla on omansa.",
    home: "Kotona",
    home_helper: "Ota pois p\xE4\xE4lt\xE4, jos kamera on muualla kuin kotisijainnissasi. Sen kuvista ei silloin etsit\xE4 omia tuloja ja l\xE4ht\xF6j\xE4.",
    people: "Oma v\xE4ki",
    people_helper: "Kun joku n\xE4ist\xE4 l\xE4htee tai tulee kotiin, samaan aikaan n\xE4hty ihminen n\xE4ytet\xE4\xE4n tyypiss\xE4 Omat",
    shown: "N\xE4ytett\xE4v\xE4t tiedot",
    part_days: "P\xE4iv\xE4n valinta",
    part_kinds: "Tyyppien valinta",
    part_timelines: "Aikajanat",
    days: "Kuinka monta p\xE4iv\xE4\xE4 voi selata",
    days_helper: "T\xE4m\xE4 p\xE4iv\xE4 mukaan lukien. Sek\xE4 Frigaten ett\xE4 Home Assistantin historian pit\xE4\xE4 s\xE4ily\xE4 v\xE4hint\xE4\xE4n n\xE4in kauan.",
    picture_rows: "Kuvien korkeus rivein\xE4",
    kinds: "Tyypit",
    kinds_none: "Valitse ensin kamerat",
    kinds_helper: "Mit\xE4 Frigate seuraa ja kuuntelee valituilla kameroilla. Kytkin kertoo, onko tyyppi p\xE4\xE4ll\xE4, kun kortti avataan.",
    kinds_helper_fixed: "Mit\xE4 Frigate seuraa ja kuuntelee valituilla kameroilla. Kytkin kertoo, n\xE4ytet\xE4\xE4nk\xF6 tyyppi.",
    kind_shown: "N\xE4yt\xE4 {name}",
    kind_hidden: "Ei valittavissa kortilla",
    color: "V\xE4ri",
    color_text: "Tekstin v\xE4ri",
    offered: "Valittavissa kortilla",
    alerts_only: "Vain h\xE4lytykset",
    alerts_only_helper: "Frigaten pelk\xE4t havainnot j\xE4tet\xE4\xE4n pois",
    up: "Siirr\xE4 yl\xF6s",
    down: "Siirr\xE4 alas",
    remove: "Poista"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text2 = read(LANGUAGES[code], key);
    if (text2 !== void 0) {
      return text2;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/kinds.ts
var PERSON = "person";
var OWN = "own";
var LOOKS = {
  person: ["mdi:walk", "primary-text"],
  own: ["mdi:home-account", "blue-grey"],
  baby: ["mdi:baby-face-outline", "pink"],
  car: ["mdi:car", "purple"],
  truck: ["mdi:truck", "purple"],
  garbage_truck: ["mdi:truck", "brown"],
  bus: ["mdi:bus", "indigo"],
  school_bus: ["mdi:bus-school", "indigo"],
  motorcycle: ["mdi:motorbike", "deep-purple"],
  bicycle: ["mdi:bicycle", "cyan"],
  boat: ["mdi:sail-boat", "cyan"],
  dog: ["mdi:dog-side", "green"],
  cat: ["mdi:cat", "teal"],
  bird: ["mdi:bird", "light-green"],
  horse: ["mdi:horse", "brown"],
  cow: ["mdi:cow", "brown"],
  sheep: ["mdi:sheep", "brown"],
  goat: ["mdi:paw", "brown"],
  deer: ["mdi:paw", "brown"],
  bear: ["mdi:paw", "red"],
  fox: ["mdi:paw", "deep-orange"],
  raccoon: ["mdi:paw", "grey"],
  rabbit: ["mdi:rabbit", "grey"],
  squirrel: ["mdi:paw", "deep-orange"],
  package: ["mdi:package-variant-closed", "brown"],
  robot_lawnmower: ["mdi:robot-mower", "lime"],
  bark: ["mdi:volume-high", "orange"],
  speech: ["mdi:account-voice", "pink"],
  yell: ["mdi:bullhorn", "red"],
  crying: ["mdi:emoticon-cry-outline", "pink"],
  fire_alarm: ["mdi:fire-alert", "red"],
  smoke_detector: ["mdi:fire-alert", "red"],
  car_alarm: ["mdi:alarm-light", "red"],
  siren: ["mdi:alarm-light", "red"],
  glass: ["mdi:glass-fragile", "cyan"],
  doorbell: ["mdi:doorbell", "amber"],
  knock: ["mdi:door", "amber"]
};
var OTHER_OBJECT = ["mdi:shape-outline", "grey"];
var OTHER_SOUND = ["mdi:volume-high", "deep-orange"];
var ALERTS = [PERSON, OWN, "car"];
function cssColor(color) {
  return /^[a-z-]+$/.test(color) ? `var(--${color}-color, ${color})` : color;
}
function defaultsOf(label, sound, first) {
  const [icon, color] = LOOKS[label] ?? (sound ? OTHER_SOUND : OTHER_OBJECT);
  return { icon, color, shown: first, offered: true, alerts_only: ALERTS.includes(label) };
}
function labelsOf(sources, states, household) {
  const all = [...sources].flatMap((source) => source.labels);
  const live = all.filter(({ entity }) => states[entity] && !states[entity].attributes.restored);
  const found = /* @__PURE__ */ new Map();
  for (const { label, sound } of live.length ? live : all) found.set(label, (found.get(label) ?? true) && sound);
  if (!found.size) found.set(PERSON, false);
  if (household && found.has(PERSON)) found.set(OWN, false);
  const order = Object.keys(LOOKS);
  const place = (label) => order.includes(label) ? order.indexOf(label) : order.length;
  return [...found].map(([label, sound]) => ({ label, sound })).sort((a3, b3) => Number(a3.sound) - Number(b3.sound) || place(a3.label) - place(b3.label) || a3.label.localeCompare(b3.label));
}
function settingsOf({ label, sound }, index, settings = {}) {
  const given = (of) => Object.fromEntries(Object.entries(settings?.[of] ?? {}).filter(([, value]) => value != null && value !== ""));
  const all = { ...defaultsOf(label, sound, index === 0), ...given(label) };
  return label === OWN ? { ...all, alerts_only: given(PERSON).alerts_only ?? true } : all;
}
function kindsOf(labels, settings) {
  return labels.map((label, index) => {
    const { icon, color, shown, offered, alerts_only } = settingsOf(label, index, settings);
    return { label: label.label, icon, color: cssColor(color), shown, offered, alertsOnly: alerts_only };
  });
}
function kindName(language, label) {
  const key = `kinds.${label}`;
  const name = translate(language, key);
  if (name !== key) return name;
  const words = label.replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}
function uniqueId(id) {
  const [entry = "", type = "", ...rest] = id.split(":");
  return { entry, type, rest: rest.join(":") };
}
var LABEL_SENSORS = ["occupancy_sensor", "audio_sensor"];
async function findSources(hass, cameras) {
  const registry = Object.values(hass.entities ?? {}).filter((entity) => entity?.platform === "frigate");
  const devices = new Set(cameras.map(({ entity }) => hass.entities?.[entity]?.device_id).filter(Boolean));
  const ids = registry.filter(
    (entity) => entity.entity_id.startsWith("camera.") || entity.entity_id.startsWith("binary_sensor.") && devices.has(entity.device_id ?? void 0)
  ).map((entity) => entity.entity_id);
  if (!cameras.some(({ entity }) => ids.includes(entity))) return /* @__PURE__ */ new Map();
  const entries = await hass.callWS({
    type: "config/entity_registry/get_entries",
    entity_ids: ids
  });
  const known2 = ids.flatMap((entity) => entries[entity] ? [{ entity, ...uniqueId(entries[entity].unique_id) }] : []);
  const instances = /* @__PURE__ */ new Map();
  for (const { entity, entry } of known2) {
    const instance = hass.states[entity]?.attributes.client_id;
    if (typeof instance === "string") instances.set(entry, instance);
  }
  const sources = /* @__PURE__ */ new Map();
  for (const { entity } of cameras) {
    const camera = known2.find((candidate) => candidate.entity === entity && candidate.type === "camera");
    if (!camera) continue;
    const labels = known2.filter(({ entry, type, rest }) => entry === camera.entry && LABEL_SENSORS.includes(type) && rest.startsWith(`${camera.rest}_`)).filter((sensor) => hass.entities?.[sensor.entity]?.device_id === hass.entities?.[entity]?.device_id).map(({ entity: sensor, type, rest }) => ({
      label: rest.slice(camera.rest.length + 1),
      sound: type === "audio_sensor",
      entity: sensor
    })).filter(({ label }) => label !== "all");
    sources.set(entity, { entity, camera: camera.rest, instance: instances.get(camera.entry) ?? "frigate", labels });
  }
  return sources;
}

// src/day.ts
var VISIT_GAP = 10 * 60;
var LEAVING = { before: 15 * 60, after: 2 * 60 };
var COMING = { before: 5 * 60, after: 10 * 60 };
var OUTAGE_GAP = 10 * 60;
var OUTAGE_LEAST = 3 * 60;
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
function movesNear(moves, { start, end }) {
  const nearest = /* @__PURE__ */ new Map();
  for (const move of moves.filter((move2) => near(move2, start, end))) {
    const other = nearest.get(move.person);
    if (!other || Math.abs(move.at - start) < Math.abs(other.at - start)) nearest.set(move.person, move);
  }
  return [...nearest.values()];
}
function labelsIn({ data }, objects) {
  const tracked = (data.detections ?? []).flatMap((id) => objects.get(id)?.label ?? []);
  return /* @__PURE__ */ new Set([...(data.objects ?? []).map((label) => label.replace(/-verified$/, "")), ...data.audio ?? [], ...tracked]);
}
function grouped(reviews, now, kindOf) {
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
  return visits;
}
function visitsOf({ reviews, objects, moves, away, now }, kinds, on) {
  const labels = new Map(reviews.map((review) => [review, labelsIn(review, objects)]));
  const has = (review, label, { alertsOnly }) => labels.get(review).has(label) && (!alertsOnly || review.severity === "alert");
  const own = /* @__PURE__ */ new Map();
  const household = kinds.find(({ label }) => label === OWN);
  if (household) {
    for (const visit of grouped(reviews, now, (review) => has(review, PERSON, household) ? OWN : void 0)) {
      const near2 = away.has(visit.camera) ? [] : movesNear(moves, visit);
      if (near2.length) visit.reviews.forEach((review) => own.set(review, near2));
    }
  }
  const isOf = (review, kind) => {
    if (kind.label === OWN) return own.has(review);
    return has(review, kind.label, kind) && !(kind.label === PERSON && own.has(review));
  };
  const chosen = kinds.filter(({ label }) => on.has(label));
  return grouped(reviews, now, (review) => chosen.find((kind) => isOf(review, kind))?.label).map((visit) => ({ ...visit, moves: visit.kind === OWN ? own.get(visit.reviews[0]) : [] })).sort((a3, b3) => b3.start - a3.start);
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
  const label = visit.kind === OWN ? PERSON : visit.kind;
  const worth = ({ data }) => (data.top_score ?? 0) * Math.sqrt(data.box[2] * data.box[3]);
  return visit.reviews.flatMap(({ data }) => data.detections ?? []).flatMap((id) => objects.get(id) ?? []).filter((object) => object.label === label && object.has_snapshot && object.data.box).reduce((best, object) => best && worth(best) >= worth(object) ? best : object, void 0);
}
var mostPictures = (pictureRows) => pictureRows < 3 ? 6 : 9;
function pageOf(visits, page, most) {
  const rest = visits.slice(page * (most - 1));
  return rest.length > most ? { shown: rest.slice(0, most - 1), left: rest.slice(most - 1) } : { shown: rest, left: [] };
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

// src/editor-parts.ts
function helperOf(text2, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text2(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function shownField(offered, label) {
  return {
    name: "shown",
    selector: { select: { multiple: true, mode: "list", options: offered.map((value) => ({ value, label: label(value) })) } }
  };
}
function shownOf(offered, hidden) {
  return offered.filter((part) => !(hidden ?? []).includes(part));
}
function hiddenOf(all, offered, shown, hidden) {
  return all.filter((part) => offered.includes(part) ? !shown.includes(part) : (hidden ?? []).includes(part));
}
var editorHelperStyle = /* @__PURE__ */ (() => i`
    .editor-helper {
        margin: 8px 0 24px;
        padding: 0 16px;
        font-size: 12px;
        line-height: 1.4;
        color: var(--secondary-text-color);
    }
`)();
var TYPING_MS = 350;
function typedOnly(after, before, texts) {
  const a3 = after ?? {};
  const b3 = before ?? {};
  const changed = [.../* @__PURE__ */ new Set([...Object.keys(a3), ...Object.keys(b3)])].filter((key) => JSON.stringify(a3[key]) !== JSON.stringify(b3[key]));
  return changed.length > 0 && changed.every((key) => texts.includes(key));
}
var Typing = class {
  constructor(host, send) {
    this.send = send;
    host.addEventListener("focusout", () => {
      if (this.pending !== void 0) this.now();
    });
  }
  /** A change made: a typed one waits, any other goes now. */
  changed(typed) {
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.now(), TYPING_MS);
    else this.now();
  }
  now() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.send();
  }
};
function editorTools(index, count, texts, move, remove) {
  return b2`<button class="editor-act" title=${texts.up} ?disabled=${index === 0} @click=${() => move(-1)}>
            <ha-icon icon="mdi:arrow-up"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.down} ?disabled=${index === count - 1} @click=${() => move(1)}>
            <ha-icon icon="mdi:arrow-down"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.remove} @click=${remove}>
            <ha-icon icon="mdi:delete-outline"></ha-icon>
        </button>`;
}
function itemRow(item, nested) {
  return b2`<div class="editor-item ${item.open ? "open" : ""}">
            <button class="editor-pick" aria-expanded=${item.open ? "true" : "false"} @click=${item.toggle}>
                <span class="editor-icon"><ha-icon icon=${item.icon}></ha-icon></span>
                <span class="editor-text"><b>${item.title}</b>${item.sub ? b2`<small>${item.sub}</small>` : A}</span>
                ${nested ? A : b2`<ha-icon class="editor-chevron" icon="mdi:chevron-right"></ha-icon>`}
            </button>
            ${item.tools}
        </div>
        ${item.open ? b2`<div class="editor-item-form">${item.form()}</div>` : A}`;
}
function editorList(items, texts, add, options = {}) {
  const nested = options.nested ?? false;
  return b2`<div class="editor-list ${nested ? "nested" : ""}">
        <div class="editor-heading">${texts.heading}<span>${items.length}</span></div>
        ${items.length ? items.map((item) => itemRow(item, nested)) : b2`<div class="editor-none">${texts.none}</div>`}
        <button class="editor-add" aria-expanded=${options.adding === void 0 ? A : String(options.adding)} @click=${add}>
            <ha-icon icon=${options.adding ? "mdi:close" : "mdi:plus"}></ha-icon>${texts.add}
        </button>
        ${options.after ?? A}
    </div>`;
}
var editorListStyle = /* @__PURE__ */ (() => i`
    .editor-list {
        margin: 16px 0;
        --editor-panel: var(--secondary-background-color);
    }
    .editor-list.nested {
        margin: 12px 0 4px;
        --editor-panel: var(--card-background-color);
    }
    .editor-heading {
        display: flex;
        justify-content: space-between;
        font-weight: 500;
        margin-bottom: 6px;
    }
    .editor-heading span,
    .editor-none {
        color: var(--secondary-text-color);
        font-weight: 400;
    }
    .editor-item {
        display: flex;
        align-items: center;
        gap: 4px;
        border-radius: 8px;
    }
    .editor-item.open {
        background: var(--editor-panel);
        border-radius: 8px 8px 0 0;
    }
    .editor-pick,
    .editor-act,
    .editor-add {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        cursor: pointer;
    }
    .editor-act:disabled {
        cursor: default;
        opacity: 0.35;
    }
    .editor-pick {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px;
        text-align: left;
        border-radius: 8px;
    }
    .editor-list.nested .editor-pick {
        padding: 4px;
    }
    .editor-icon {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: var(--editor-panel);
        color: var(--state-icon-color);
        --mdc-icon-size: 18px;
        line-height: 0;
    }
    .editor-text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
    }
    .editor-text b {
        font-weight: 500;
    }
    .editor-text b,
    .editor-text small {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .editor-text small {
        color: var(--secondary-text-color);
        font-size: 12px;
    }
    .editor-chevron {
        flex: none;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
        transition: transform var(--ha-animation-duration-normal, 250ms) ease;
    }
    .editor-item.open .editor-chevron {
        transform: rotate(90deg);
    }
    .editor-act {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }
    .editor-item-form {
        background: var(--editor-panel);
        border-radius: 0 0 8px 8px;
        padding: 4px 12px 12px;
        margin-bottom: 6px;
    }
    .editor-list.nested .editor-item-form {
        padding: 4px 8px;
    }
    .editor-add {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
        padding: 6px 12px;
        border-radius: 999px;
        color: var(--primary-color);
        border: 1px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
        --mdc-icon-size: 18px;
    }
    @media (hover: hover) {
        .editor-item:not(.open) .editor-pick:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
        .editor-pick:hover .editor-chevron {
            color: var(--primary-text-color);
        }
        .editor-act:not(:disabled):hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            color: var(--primary-text-color);
        }
        .editor-add:hover {
            border-color: var(--secondary-text-color);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .editor-chevron {
            transition: none;
        }
    }
`)();

// src/hass.ts
function entityName(hass, id) {
  const state = hass?.states[id];
  if (!state) return id;
  const name = hass?.formatEntityName?.(state, [{ type: "device" }]) || hass?.formatEntityName?.(state, [{ type: "entity" }]) || state.attributes.friendly_name;
  return typeof name === "string" && name ? name : id;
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
var lookSwitch = /* @__PURE__ */ (() => i`
    .look-switch {
        position: relative;
        flex: none;
        width: 36px;
        height: 20px;
        margin: 0;
        padding: 0;
        border: 0;
        border-radius: 10px;
        background: color-mix(in srgb, var(--secondary-text-color) 30%, transparent);
        cursor: pointer;
        transition: background-color 0.2s ease;
    }

    .look-switch::before {
        content: "";
        position: absolute;
        top: 3px;
        inset-inline-start: 3px;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: var(--secondary-text-color);
        transition:
            inset-inline-start 0.2s ease,
            background-color 0.2s ease;
    }

    /* A finger's worth of room around it, which takes none in the layout. */
    .look-switch::after {
        content: "";
        position: absolute;
        inset: -10px -6px;
    }

    .look-switch.on {
        background: color-mix(in srgb, var(--success-color, #43a047) 35%, transparent);
    }

    .look-switch.on::before {
        inset-inline-start: 19px;
        background: var(--success-color, #43a047);
    }

    .look-switch:disabled {
        opacity: 0.4;
        cursor: default;
    }

    .look-switch:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
    }

    @media (hover: hover) {
        .look-switch:not(:disabled):hover::before {
            background: var(--primary-text-color);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .look-switch,
        .look-switch::before {
            transition: none;
        }
    }
`)();
function slideSwitch(on, name, turn) {
  return b2`<button
        type="button"
        role="switch"
        class="look-switch ${on ? "on" : ""}"
        aria-checked=${on ? "true" : "false"}
        aria-label=${name}
        title=${name}
        ?disabled=${on === void 0}
        @click=${turn}
    ></button>`;
}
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
function message(classes, icon, text2, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text2 : A}>${text2}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text2, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text2, ids);
}
function nothingToShow(icon, text2, { middle = false, beside = false } = {}) {
  return message(`${middle ? "look-middle" : ""} ${middle && beside ? "look-beside" : ""}`.trim(), icon, text2, []);
}

// src/types.ts
var PARTS = ["days", "kinds", "timelines"];
var DEFAULT_ICON = "mdi:cctv";
var DAYS = { least: 1, usual: 10, most: 90 };
var PICTURE_ROWS = { least: 2, usual: 4, most: 10 };
function camerasOf(config) {
  return (config.cameras ?? []).map((camera) => typeof camera === "string" ? { entity: camera } : camera).filter((camera) => camera.entity);
}
function shows(config, part) {
  return !config.hide?.includes(part);
}
function titleOf(config, fallback) {
  return String(config.title ?? fallback).trim();
}
function iconOf(config) {
  return config.icon ?? DEFAULT_ICON;
}
function timelinesOf(cameras) {
  const timelines = [];
  for (const camera of cameras) {
    const name = camera.timeline?.trim() ?? "";
    const shared = name ? timelines.find((timeline) => timeline.name === name) : void 0;
    if (shared) shared.cameras.push(camera);
    else timelines.push({ name, cameras: [camera] });
  }
  return timelines;
}
var ROW_PX = 56;
var ROW_GAP_PX = 8;
var PART_PX = { padding: 32, header: 40, pills: 34, timeline: 17, timelinesEnd: 39 };
function sizeOf(config) {
  const header = titleOf(config, "-") !== "" || iconOf(config) !== "" || shows(config, "days");
  const timelines = timelinesOf(camerasOf(config)).length;
  const parts = PART_PX.padding + (header ? PART_PX.header : 0) + (shows(config, "kinds") ? PART_PX.pills : 0) + (shows(config, "timelines") && timelines ? timelines * PART_PX.timeline + PART_PX.timelinesEnd : 0);
  const rows = (config.picture_rows ?? PICTURE_ROWS.usual) + Math.round(parts / (ROW_PX + ROW_GAP_PX));
  return { rows, height: rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX };
}
var isObject = (value) => !!value && typeof value === "object" && !Array.isArray(value);
var within = (value, { least, most }) => value == null || Number.isInteger(value) && value >= least && value <= most;
var text = (value) => typeof value === "string";
var textOrNone = (value) => value == null || text(value);
var flagOrNone = (value) => value == null || typeof value === "boolean";
var CAMERA_FIELDS = { entity: text, name: textOrNone, timeline: textOrNone, home: flagOrNone };
var KIND_FIELDS = {
  icon: textOrNone,
  color: textOrNone,
  shown: flagOrNone,
  offered: flagOrNone,
  alerts_only: flagOrNone
};
function wrongField(option, objects, fields) {
  const wrong = objects.filter(isObject).flatMap((object) => Object.keys(fields).filter((name) => !fields[name](object[name])));
  return wrong.length ? `${option}.${wrong[0]}` : void 0;
}
function wrongOption(config) {
  const list = (value, test) => value == null || Array.isArray(value) && value.every(test);
  const checks = [
    ["cameras", list(config.cameras, (camera) => text(camera) || isObject(camera))],
    ["people", list(config.people, text)],
    ["hide", list(config.hide, (part) => PARTS.includes(part))],
    ["icon", config.icon == null || text(config.icon)],
    ["picture_rows", within(config.picture_rows, PICTURE_ROWS)],
    ["days", within(config.days, DAYS)],
    [
      "kinds",
      config.kinds == null || isObject(config.kinds) && Object.values(config.kinds).every((kind) => kind == null || isObject(kind))
    ]
  ];
  return checks.find(([, right]) => !right)?.[0] ?? wrongField("cameras", config.cameras ?? [], CAMERA_FIELDS) ?? wrongField("kinds", Object.values(config.kinds ?? {}), KIND_FIELDS);
}

// src/editor.ts
var HEADER = [
  { name: "title", selector: { text: {} } },
  { name: "icon", selector: { icon: {} } }
];
var PEOPLE = [{ name: "people", selector: { entity: { multiple: true, filter: { domain: "person" } } } }];
var TEXTS = ["title", "name", "timeline", "days", "picture_rows"];
var steps = (name, { least, most }, mode) => ({
  name,
  selector: { number: { min: least, max: most, step: 1, mode } }
});
function tidied(value, defaults = {}) {
  const kept = Object.entries(value).filter(
    ([name, given]) => given != null && given !== "" && given !== defaults[name]
  );
  return Object.fromEntries(kept);
}
var CameraDayCardEditor = class extends i4 {
  constructor() {
    super();
    this.config = { type: "custom:camera-day-card" };
    this.sources = /* @__PURE__ */ new Map();
    this.typing = new Typing(this, () => this.send());
    this.typed = {};
    this.text = (key) => translate(this.language(), key);
    this.addEventListener("focusout", () => this.typed = {});
  }
  /** An option the form can't show sends Home Assistant to the YAML editor instead. */
  setConfig(config) {
    const wrong = wrongOption(config);
    if (wrong) throw new Error(this.text("common.wrong_option").replace("{option}", wrong));
    this.config = config;
  }
  willUpdate() {
    if (!this.hass) return;
    const cameras = camerasOf(this.config);
    const asked = { cameras: cameras.map(({ entity }) => entity).join(), entities: this.hass.entities };
    if (asked.cameras === this.asked?.cameras && asked.entities === this.asked.entities) return;
    this.asked = asked;
    findSources(this.hass, cameras).then(
      (sources) => {
        if (asked === this.asked) this.sources = sources;
      },
      (error) => console.warn("camera-day-card:", error)
    );
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
  /** Takes a change into the configuration and tells Home Assistant of it. */
  commit(config, typed = false) {
    this.config = config;
    this.typing.changed(typed);
  }
  send() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  /** Sets options of the card, or takes out the ones that are undefined. */
  set(options, typed = false) {
    const config = Object.fromEntries(Object.entries({ ...this.config, ...options }).filter(([, value]) => value !== void 0));
    this.commit(config, typed);
  }
  form(data, schema, changed) {
    return b2`<ha-form
            .hass=${this.hass}
            .data=${data}
            .schema=${schema}
            .computeLabel=${({ name }) => this.text(`editor.${name}`)}
            .computeHelper=${({ name }) => helperOf(this.text, name, this.text("common.title"))}
            @value-changed=${(event) => {
      event.stopPropagation();
      changed(event.detail.value);
    }}
        ></ha-form>`;
  }
  render() {
    if (!this.hass) return A;
    const { config } = this;
    const parts = {
      shown: shownOf(PARTS, config.hide),
      days: config.days ?? DAYS.usual,
      picture_rows: config.picture_rows ?? PICTURE_ROWS.usual,
      ...this.typed
    };
    const schema = [
      shownField(PARTS, (part) => this.text(`editor.part_${part}`)),
      ...shows(config, "days") ? [steps("days", DAYS, "box")] : [],
      steps("picture_rows", PICTURE_ROWS, "slider")
    ];
    return b2`${this.form({ title: config.title, icon: iconOf(config) }, HEADER, (value) => this.setHeader(value))}
            ${this.renderCameras()}
            ${this.form(
      { people: config.people ?? [] },
      PEOPLE,
      ({ people }) => this.set({ people: people?.length ? people : void 0 })
    )}
            <div class="parts">${this.form(parts, schema, (value) => this.setParts(value, parts))}</div>
            ${this.renderKinds()}`;
  }
  setHeader({ title, icon }) {
    const header = {
      // One set empty in YAML hides it, and stays until it is typed over.
      title: title === this.config.title ? title : title || void 0,
      // Left out, the icon is the default, so none is written as empty.
      icon: icon === DEFAULT_ICON ? void 0 : icon ?? ""
    };
    this.set(header, typedOnly({ ...this.config, ...header }, this.config, TEXTS));
  }
  setParts(value, before) {
    const { shown, days, picture_rows } = value;
    if (days !== before.days) this.typed = { ...this.typed, days };
    if (picture_rows !== before.picture_rows) this.typed = { ...this.typed, picture_rows };
    const hide = hiddenOf(PARTS, PARTS, shown, this.config.hide);
    const usual = (value2, limits) => {
      const number = Math.min(Math.max(Math.round(Number(value2) || limits.usual), limits.least), limits.most);
      return number === limits.usual ? void 0 : number;
    };
    this.set(
      { hide: hide.length ? hide : void 0, days: usual(days, DAYS), picture_rows: usual(picture_rows, PICTURE_ROWS) },
      typedOnly(value, before, TEXTS)
    );
  }
  // ---- The cameras ----
  cameras() {
    return (this.config.cameras ?? []).map((camera) => typeof camera === "string" ? { entity: camera } : camera);
  }
  renderCameras() {
    const cameras = this.cameras();
    const tools = { up: this.text("editor.up"), down: this.text("editor.down"), remove: this.text("editor.remove") };
    return editorList(
      cameras.map((camera, index) => ({
        icon: "mdi:cctv",
        title: camera.name?.trim() || (camera.entity ? entityName(this.hass, camera.entity) : this.text("editor.camera_new")),
        sub: camera.timeline?.trim() || void 0,
        open: this.camera === index,
        toggle: () => this.camera = this.camera === index ? void 0 : index,
        tools: editorTools(
          index,
          cameras.length,
          tools,
          (by) => this.moveCamera(index, by),
          () => this.removeCamera(index)
        ),
        form: () => this.renderCamera(cameras, index)
      })),
      { heading: this.text("editor.cameras"), none: this.text("editor.cameras_none"), add: this.text("editor.camera_add") },
      () => {
        this.camera = cameras.length;
        this.set({ cameras: [...cameras, { entity: "" }] });
      }
    );
  }
  renderCamera(cameras, index) {
    const camera = cameras[index];
    const others = cameras.filter((_2, i7) => i7 !== index).map(({ entity }) => entity);
    const schema = [
      {
        name: "entity",
        required: true,
        selector: { entity: { filter: { domain: "camera", integration: "frigate" }, exclude_entities: others } }
      },
      { name: "name", selector: { text: {} } },
      ...shows(this.config, "timelines") ? [{ name: "timeline", selector: { text: {} } }] : [],
      ...this.config.people?.length ? [{ name: "home", selector: { boolean: {} } }] : []
    ];
    return this.form({ ...camera, home: camera.home !== false }, schema, (value) => {
      const after = { ...tidied(value, { home: true }), entity: value.entity ?? "" };
      this.set({ cameras: cameras.map((other, i7) => i7 === index ? after : other) }, typedOnly(after, camera, TEXTS));
    });
  }
  moveCamera(index, by) {
    const cameras = this.cameras();
    const target = index + by;
    [cameras[index], cameras[target]] = [cameras[target], cameras[index]];
    if (this.camera === index) this.camera = target;
    else if (this.camera === target) this.camera = index;
    this.set({ cameras });
  }
  removeCamera(index) {
    if (this.camera === index) this.camera = void 0;
    else if (this.camera !== void 0 && this.camera > index) this.camera -= 1;
    this.set({ cameras: this.cameras().filter((_2, i7) => i7 !== index) });
  }
  // ---- The types ----
  /** The types as the shared lists are drawn, each icon in its own colour. None is added by hand, as Frigate has them. */
  renderKinds() {
    const labels = this.sources.size ? labelsOf(this.sources.values(), this.hass.states, !!this.config.people?.length) : [];
    const kinds = kindsOf(labels, this.config.kinds);
    const pills = shows(this.config, "kinds");
    return b2`<div class="editor-list">
                <div class="editor-heading">${this.text("editor.kinds")}<span>${kinds.length}</span></div>
                ${kinds.length ? kinds.map((kind, index) => this.renderKind(kind, labels[index], index, pills)) : b2`<div class="editor-none">${this.text("editor.kinds_none")}</div>`}
            </div>
            ${kinds.length ? b2`<div class="editor-helper">${this.text(pills ? "editor.kinds_helper" : "editor.kinds_helper_fixed")}</div>` : A}`;
  }
  renderKind(kind, label, index, pills) {
    const open = this.kind === kind.label;
    const name = kindName(this.language(), kind.label);
    const defaults = defaultsOf(label.label, label.sound, index === 0);
    return b2`<div class="editor-item ${open ? "open" : ""}">
                <button
                    class="editor-pick"
                    aria-expanded=${open ? "true" : "false"}
                    @click=${() => this.kind = open ? void 0 : kind.label}
                >
                    <span class="editor-icon"><ha-icon icon=${kind.icon} style="color: ${kind.color}"></ha-icon></span>
                    <span class="editor-text"
                        ><b>${name}</b>${pills && !kind.offered ? b2`<small>${this.text("editor.kind_hidden")}</small>` : A}</span
                    >
                    <ha-icon class="editor-chevron" icon="mdi:chevron-right"></ha-icon>
                </button>
                ${slideSwitch(
      kind.shown,
      this.text("editor.kind_shown").replace("{name}", () => name),
      () => this.setKind(kind.label, { shown: !kind.shown }, defaults)
    )}
            </div>
            ${open ? b2`<div class="editor-item-form">${this.renderKindForm(label, index, pills, defaults)}</div>` : A}`;
  }
  renderKindForm(label, index, pills, defaults) {
    const settings = { ...settingsOf(label, index, this.config.kinds) };
    const named = [{ value: "primary-text", label: this.text("editor.color_text"), display_color: "var(--primary-text-color)" }];
    const schema = [
      { name: "icon", selector: { icon: {} } },
      { name: "color", selector: { ui_color: { default_color: defaults.color, extra_options: named } } },
      ...pills ? [{ name: "offered", selector: { boolean: {} } }] : [],
      // The household's are the people's.
      ...label.label === OWN ? [] : [{ name: "alerts_only", selector: { boolean: {} } }]
    ];
    const data = Object.fromEntries(schema.map(({ name }) => [name, settings[name]]));
    return this.form(data, schema, (value) => this.setKind(label.label, value, defaults));
  }
  /** Writes a type's settings, those at their defaults left out, and the type with them when none is left. */
  setKind(label, value, defaults) {
    const kinds = { ...this.config.kinds };
    const kind = tidied({ ...kinds[label], ...value }, defaults);
    if (Object.keys(kind).length) kinds[label] = kind;
    else delete kinds[label];
    this.set({ kinds: Object.keys(kinds).length ? kinds : void 0 });
  }
};
CameraDayCardEditor.styles = [
  editorListStyle,
  editorHelperStyle,
  lookSwitch,
  i`
            .parts {
                margin-top: 24px;
            }

            .editor-item .look-switch {
                margin: 0 8px;
            }

            .editor-icon ha-icon {
                display: flex;
            }
        `
];
__decorateClass([
  n4({ attribute: false })
], CameraDayCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], CameraDayCardEditor.prototype, "config", 2);
__decorateClass([
  r5()
], CameraDayCardEditor.prototype, "camera", 2);
__decorateClass([
  r5()
], CameraDayCardEditor.prototype, "kind", 2);
__decorateClass([
  r5()
], CameraDayCardEditor.prototype, "sources", 2);
__decorateClass([
  r5()
], CameraDayCardEditor.prototype, "typed", 2);
if (!customElements.get("camera-day-card-editor")) customElements.define("camera-day-card-editor", CameraDayCardEditor);

// src/zone.ts
var HOUR = 36e5;
var DAY = 24 * HOUR;
var Zone = class {
  constructor(name) {
    this.name = name;
    if (name) {
      this.format = new Intl.DateTimeFormat("en", {
        timeZone: name,
        hourCycle: "h23",
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        second: "numeric"
      });
    }
  }
  /** How far the zone's clock is ahead of UTC at a moment. */
  offset(time) {
    if (!this.format) return -new Date(time).getTimezoneOffset() * 6e4;
    const parts = this.format.formatToParts(time);
    const part = (type) => Number(parts.find((entry) => entry.type === type)?.value);
    const clock = Date.UTC(part("year"), part("month") - 1, part("day"), part("hour"), part("minute"), part("second"));
    return clock - Math.floor(time / 1e3) * 1e3;
  }
  /** The calendar day a moment is on, as a number that grows by one a day. */
  day(time) {
    return Math.floor((time + this.offset(time)) / DAY);
  }
  /** The moment the zone's clock shows an hour of a calendar day, so a day starts at its hour 0 and ends at 24. */
  at(day, hour = 0) {
    const clock = day * DAY + hour * HOUR;
    const first = clock - this.offset(clock);
    const second = clock - this.offset(first);
    return this.offset(second) === this.offset(first) ? second : Math.max(first, second);
  }
};

// src/format.ts
var Viewer = class {
  constructor(language, hass) {
    this.language = language;
    this.formats = /* @__PURE__ */ new Map();
    this.zone = new Zone(hass?.locale?.time_zone === "server" ? hass.config?.time_zone : void 0);
    const choice = hass?.locale?.time_format;
    const own = () => new Intl.DateTimeFormat(choice === "system" ? void 0 : language, { hour: "numeric" }).resolvedOptions().hour12;
    this.half = choice === "12" || choice !== "24" && own() === true;
  }
  /** The formatter is kept, as making one costs far more than using it. */
  write(milliseconds, options, timeZone = this.zone.name) {
    const key = JSON.stringify({ ...options, timeZone });
    let format = this.formats.get(key);
    if (!format) this.formats.set(key, format = new Intl.DateTimeFormat(this.language, { ...options, timeZone }));
    return format.format(milliseconds);
  }
  /** "14.21" in Finnish, "2:21 PM" in English. */
  clock(time) {
    return this.write(time * 1e3, { hour: "numeric", minute: "2-digit", hourCycle: this.half ? "h12" : "h23" });
  }
  /** An hour on the timelines' scale, "12" or "12 PM". A day's last hour is 24, or midnight again. */
  hour(hour) {
    return this.half ? this.write(Date.UTC(2e3, 0, 1, hour), { hour: "numeric", hourCycle: "h12" }, "UTC") : String(hour);
  }
  /** "ma 18.5." in Finnish, "Mon 5/18" in English. */
  date(time) {
    const [weekday, day] = [{ weekday: "short" }, { day: "numeric", month: "numeric" }].map(
      (options) => this.write(time * 1e3, options)
    );
    return `${weekday} ${day}`;
  }
  /** The start and the end of the day `back` days ago. */
  day(now, back) {
    const day = this.zone.day(now * 1e3) - back;
    return { start: this.zone.at(day) / 1e3, end: this.zone.at(day + 1) / 1e3 };
  }
};

// src/side-scroll.ts
var DRAG_PX = 4;
var FADE_PX = 24;
var sideScrollStyles = /* @__PURE__ */ (() => i`
    .look-side-scroll {
        display: flex;
        flex-wrap: nowrap;
        overflow-x: auto;
        overflow-y: hidden;
        scrollbar-width: none;
        overscroll-behavior-x: contain;
    }
    .look-side-scroll::-webkit-scrollbar {
        display: none;
    }
    .look-side-scroll > * {
        flex: none;
    }
    .look-side-scroll.look-dragging {
        cursor: grabbing;
        user-select: none;
    }
    .look-side-scroll.look-fade-left {
        mask-image: linear-gradient(to right, transparent, #000 ${FADE_PX}px);
    }
    .look-side-scroll.look-fade-right {
        mask-image: linear-gradient(to left, transparent, #000 ${FADE_PX}px);
    }
    .look-side-scroll.look-fade-left.look-fade-right {
        mask-image: linear-gradient(to right, transparent, #000 ${FADE_PX}px, #000 calc(100% - ${FADE_PX}px), transparent);
    }
`)();
function markSides(row) {
  const hidden = row.scrollWidth - row.clientWidth;
  row.classList.toggle("look-fade-left", hidden > 1 && row.scrollLeft > 1);
  row.classList.toggle("look-fade-right", hidden > 1 && hidden - row.scrollLeft > 1);
}
function clearOfFades(rowLeft, rowWidth, scrollLeft, buttonLeft, buttonWidth) {
  const start = buttonLeft - rowLeft + scrollLeft;
  if (start - FADE_PX < scrollLeft) return Math.max(0, start - FADE_PX);
  if (start + buttonWidth + FADE_PX > scrollLeft + rowWidth) return start + buttonWidth + FADE_PX - rowWidth;
  return scrollLeft;
}
var SideScroll = class {
  constructor(host, rows) {
    this.rows = rows;
    this.followed = /* @__PURE__ */ new WeakSet();
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver((entries) => entries.forEach((e6) => markSides(e6.target)));
    host.addController(this);
  }
  hostUpdated() {
    for (const row of this.rows()) {
      if (!this.followed.has(row)) {
        this.followed.add(row);
        this.follow(row);
      }
      markSides(row);
    }
  }
  /** A host moved back into the page observes its rows again, as disconnecting it stopped every observation. */
  hostConnected() {
    for (const row of this.rows()) this.resizes?.observe(row);
  }
  hostDisconnected() {
    this.resizes?.disconnect();
  }
  follow(row) {
    this.resizes?.observe(row);
    row.addEventListener("scroll", () => markSides(row), { passive: true });
    let start;
    let dragged = false;
    row.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0 || row.scrollWidth <= row.clientWidth) return;
      start = { x: event.clientX, left: row.scrollLeft, id: event.pointerId };
      dragged = false;
    });
    row.addEventListener("pointermove", (event) => {
      if (!start || event.pointerId !== start.id) return;
      const moved = event.clientX - start.x;
      if (!dragged && Math.abs(moved) < DRAG_PX) return;
      if (!dragged) {
        dragged = true;
        try {
          row.setPointerCapture(event.pointerId);
        } catch {
        }
        row.classList.add("look-dragging");
      }
      row.scrollLeft = start.left - moved;
    });
    const end = () => {
      start = void 0;
      row.classList.remove("look-dragging");
    };
    row.addEventListener("pointerup", end);
    row.addEventListener("pointercancel", end);
    row.addEventListener(
      "click",
      (event) => {
        if (dragged) {
          dragged = false;
          event.stopPropagation();
          event.preventDefault();
          return;
        }
        const button = event.target.closest("button");
        if (!button || button.parentElement !== row) return;
        const rowBox = row.getBoundingClientRect();
        const box = button.getBoundingClientRect();
        const left = clearOfFades(rowBox.left, row.clientWidth, row.scrollLeft, box.left, box.width);
        const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        if (left !== row.scrollLeft) row.scrollTo({ left, behavior: still ? "auto" : "smooth" });
      },
      true
    );
  }
};

// src/camera-day-card.ts
var REFRESH_MS = 6e4;
var SIGNED_S = 24 * 3600;
var MARGIN_S = 15 * 60;
var PICTURE_PX = 480;
var STUB_CAMERAS = 4;
function stubConfig(hass) {
  const cameras = Object.values(hass?.states ?? {}).filter((state) => state.entity_id.startsWith("camera.") && state.attributes.client_id && state.attributes.camera_name).map((state) => state.entity_id).sort();
  return { cameras: cameras.slice(0, STUB_CAMERAS).map((entity) => ({ entity })) };
}
var CameraDayCard = class extends i4 {
  constructor() {
    super();
    this.back = 0;
    this.turned = /* @__PURE__ */ new Map();
    this.page = 0;
    this.labels = [];
    this.signed = /* @__PURE__ */ new Map();
    this.broken = /* @__PURE__ */ new Set();
    this.kinds = [];
    /** The day's visits of the kinds that are on, the newest first. */
    this.visits = [];
    this.signing = /* @__PURE__ */ new Set();
    this.asked = 0;
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.aimAll());
    /** A past day doesn't change, so it is asked for again only when midnight has made it another day. */
    this.refresh = () => {
      if (document.visibilityState !== "visible" || !this.viewer) return;
      const { start } = this.viewer.day(Date.now() / 1e3, this.back);
      if (this.back === 0 || this.fault || this.day?.start !== start) void this.load();
    };
    /**
     * Home Assistant forgets the addresses it has signed when it restarts, which it may have done while the card was out of
     * touch or off the page. It counts a picture asked for with a dead one as a failed login, and can ban the device for them.
     */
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
        this.held = void 0;
        if (this.swept) this.open = this.swept;
      },
      end: () => {
        this.held = void 0;
        this.swept = void 0;
      },
      /** The arrow keys go from visit to visit, the first press to the newest one. */
      key: (event) => {
        if (event.key === "Escape") this.open = void 0;
        const by = event.key === "ArrowLeft" ? 1 : event.key === "ArrowRight" ? -1 : 0;
        if (!by || !this.visits.length) return;
        event.preventDefault();
        const at = this.visits.findIndex(({ key }) => key === this.open);
        this.open = this.visits[at < 0 ? 0 : Math.min(Math.max(at + by, 0), this.visits.length - 1)].key;
      }
    };
    new SideScroll(this, () => this.renderRoot.querySelectorAll(".look-side-scroll"));
  }
  static getConfigElement() {
    return document.createElement("camera-day-card-editor");
  }
  static getStubConfig(hass) {
    return stubConfig(hass);
  }
  setConfig(config) {
    const wrong = config ? wrongOption(config) : "type";
    if (wrong) throw new Error(this.text("common.wrong_option").replace("{option}", wrong));
    const before = this.config;
    const same = (...options) => options.every((name) => JSON.stringify(before?.[name]) === JSON.stringify(config[name]));
    this.config = config;
    const back = shows(config, "days") ? Math.min(this.back, (config.days ?? DAYS.usual) - 1) : 0;
    if (!same("kinds", "hide")) this.turned = /* @__PURE__ */ new Map();
    if (back === this.back && same("cameras", "people")) return;
    this.back = back;
    this.home();
    if (this.viewer && this.isConnected) void this.load();
  }
  getCardSize() {
    return this.config ? Math.ceil(sizeOf(this.config).height / 50) : 1;
  }
  /** The rows follow from the options, so the layout tab can't change them. The card has one layout, a whole section wide. */
  getGridOptions() {
    const { rows } = sizeOf(this.config ?? { type: "" });
    return { columns: 12, min_columns: 12, max_columns: 12, rows, min_rows: rows, max_rows: rows };
  }
  connectedCallback() {
    super.connectedCallback();
    this.resizes?.observe(this);
    this.timer = window.setInterval(this.refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", this.refresh);
    if (this.viewer) this.start();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.resizes?.disconnect();
    window.clearInterval(this.timer);
    document.removeEventListener("visibilitychange", this.refresh);
    this.hass?.connection?.removeEventListener("ready", this.reconnected);
  }
  /** The card reads nothing but names from the states, so the house's other changes don't draw it again. */
  shouldUpdate(changed) {
    const previous = changed.get("hass");
    if (!previous || changed.size > 1 || this.registryCame(previous)) return true;
    return ["locale", "language", "config", "formatEntityName"].some((key) => previous[key] !== this.hass?.[key]);
  }
  /** Whether the entity registry, which can come after the card, has changed while the card has nothing to show. */
  registryCame(previous) {
    return !this.day && !!previous && previous.entities !== this.hass?.entities;
  }
  willUpdate(changed) {
    if (changed.has("hass") && this.hass) {
      const first = !this.viewer;
      this.viewer = new Viewer(this.language(), this.hass);
      if (first) this.start();
      else if (this.registryCame(changed.get("hass"))) void this.load();
    }
    if (["labels", "config", "day", "turned"].some((name) => changed.has(name))) {
      this.kinds = kindsOf(this.labels, this.config?.kinds);
      this.visits = this.day ? visitsOf(this.day.data, this.kinds, new Set(this.chosen().map(({ label }) => label))) : [];
    }
  }
  updated() {
    this.aimAll();
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
  text(key) {
    return translate(this.language(), key);
  }
  // ---- The data ----
  start() {
    this.hass.connection?.addEventListener("ready", this.reconnected);
    this.reconnected();
  }
  async load() {
    const { hass, config, viewer } = this;
    const cameras = camerasOf(config ?? {});
    const ask = ++this.asked;
    if (!hass?.entities || !viewer || !cameras.length) return;
    const now = Date.now() / 1e3;
    const { start, end } = viewer.day(now, this.back);
    const people = config.people ?? [];
    try {
      const sources = await findSources(hass, cameras);
      if (ask !== this.asked) return;
      if (!sources.size) {
        this.day = void 0;
        this.fault = "foreign";
        return;
      }
      const labels = labelsOf(sources.values(), hass.states, people.length > 0);
      const [{ reviews, objects }, history] = await Promise.all([
        this.frigate([...sources.values()], labels, start, end),
        hass.callWS({
          type: "history/history_during_period",
          start_time: new Date((start - MARGIN_S) * 1e3).toISOString(),
          end_time: new Date(Math.min(end + MARGIN_S, now) * 1e3).toISOString(),
          entity_ids: [...people, ...sources.keys()],
          minimal_response: true,
          no_attributes: true,
          significant_changes_only: false
        })
      ]);
      if (ask !== this.asked) return;
      const until = Math.min(end, now);
      const known2 = (id) => history[id] ?? [];
      const states = ({ entity }) => sources.has(entity) ? known2(entity) : [{ s: "unavailable", lu: start }];
      this.day = {
        start,
        end,
        data: {
          // The reviews that went on over midnight are in both days' answers, and belong to the day they started on.
          reviews: reviews.filter((review) => review.start_time >= start),
          objects: new Map(objects.map((object) => [object.id, object])),
          moves: movesOf(Object.fromEntries(people.map((person) => [person, known2(person)]))),
          away: new Set(cameras.filter(({ home }) => home === false).map(({ entity }) => entity)),
          now
        },
        sources,
        empty: emptyHome(people.map(known2), start, until),
        outages: timelinesOf(cameras).map((timeline) => outagesOf(timeline.cameras.map(states), start, until))
      };
      this.labels = labels;
      this.fault = void 0;
      if (this.broken.size) this.broken = /* @__PURE__ */ new Set();
    } catch (error) {
      if (ask !== this.asked) return;
      console.warn("camera-day-card:", error);
      this.fault = "failed";
      if (this.day?.start !== start) this.day = void 0;
    }
  }
  /** The day's review items, each with its camera's entity in place of Frigate's name for it, and the objects tracked in them. */
  async frigate(sources, labels, start, end) {
    const objects = labels.filter(({ label, sound }) => !sound && label !== OWN).map(({ label }) => label);
    const answers = await Promise.all(
      [...new Set(sources.map(({ instance }) => instance))].map(async (instance) => {
        const own = sources.filter((source) => source.instance === instance);
        const which = { instance_id: instance, cameras: own.map(({ camera }) => camera), limit: 1e3 };
        const [reviews, tracked] = await Promise.all([
          this.ask({ type: "frigate/reviews/get", ...which, after: start, before: end }),
          // A tracked object can start before the review item it is in.
          objects.length ? this.ask({
            type: "frigate/events/get",
            ...which,
            labels: objects,
            after: Math.floor(start - MARGIN_S),
            before: Math.ceil(end)
          }) : []
        ]);
        const entityOf = (camera) => own.find((source) => source.camera === camera)?.entity ?? camera;
        return { reviews: reviews.map((review) => ({ ...review, camera: entityOf(review.camera) })), tracked };
      })
    );
    return { reviews: answers.flatMap(({ reviews }) => reviews), objects: answers.flatMap(({ tracked }) => tracked) };
  }
  /** The integration passes Frigate's answer on as text. */
  async ask(message2) {
    const answer = await this.hass.callWS(message2);
    return typeof answer === "string" ? JSON.parse(answer) : answer;
  }
  // ---- The pictures ----
  /** The signed address of a picture, once Home Assistant has given it, and none that may be dead. */
  address(path) {
    const known2 = this.signed.get(path);
    if (this.hass?.connected === false) {
      const drawn = [...this.renderRoot.querySelectorAll(".stage img")].map((image) => image.getAttribute("src"));
      return known2 && drawn.includes(known2.url) ? known2.url : void 0;
    }
    const age = known2 ? (Date.now() - known2.at) / 1e3 : Infinity;
    if (age < SIGNED_S / 2) return known2.url;
    if (this.hass && !this.signing.has(path)) {
      this.signing.add(path);
      this.hass.callWS({ type: "auth/sign_path", path, expires: SIGNED_S }).then(({ path: url }) => this.signed = new Map(this.signed).set(path, { url, at: Date.now() })).catch(() => this.broken = new Set(this.broken).add(path)).finally(() => this.signing.delete(path));
    }
    return age < SIGNED_S ? known2.url : void 0;
  }
  /**
   * A visit's picture, on the one it is of. Frigate keeps its snapshots for a shorter time than the visits, and the small
   * picture of the review item stands in for one that is gone, or for a sound, which has none.
   */
  picture(visit) {
    const { camera = "", instance = "" } = this.day.sources.get(visit.camera) ?? {};
    const base = `/api/frigate/${instance}`;
    const object = bestObject(visit, this.day.data.objects);
    const longest = visit.reviews.reduce((a3, b3) => (b3.end_time ?? 0) - b3.start_time > (a3.end_time ?? 0) - a3.start_time ? b3 : a3);
    const snapshot = object && `${base}/snapshot/${object.id}?crop=0&bbox=0&timestamp=0&height=${PICTURE_PX}`;
    const path = [snapshot, `${base}/clips/review/thumb-${camera}-${longest.id}.webp`].find(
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
  // ---- What is chosen ----
  step(by) {
    this.back -= by;
    this.day = void 0;
    this.fault = void 0;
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
  /** The kinds that have a pill. */
  offered() {
    return shows(this.config, "kinds") ? this.kinds.filter(({ offered }) => offered) : [];
  }
  isOn(kind) {
    return (this.offered().includes(kind) ? this.turned.get(kind.label) : void 0) ?? kind.shown;
  }
  chosen() {
    return this.kinds.filter((kind) => this.isOn(kind));
  }
  turn(kind) {
    this.turned = new Map(this.turned).set(kind.label, !this.isOn(kind));
    this.home();
  }
  /** The visit nearest the pointer on the timeline it is at, or on any when that one has none. */
  sweep(event) {
    const { day, visits } = this;
    const tracks = [...this.renderRoot.querySelectorAll(".track")].map((track) => track.getBoundingClientRect());
    if (!day || !tracks.length) return;
    const off = ({ top, height }) => Math.abs(event.clientY - top - height / 2);
    const row = tracks.reduce((best, track, index) => off(track) < off(tracks[best]) ? index : best, 0);
    if (event.type === "pointerdown") this.held = row;
    const { cameras } = timelinesOf(camerasOf(this.config))[this.held ?? row];
    const own = visits.filter(({ camera }) => cameras.some(({ entity }) => entity === camera));
    const { left, width } = tracks[0];
    const at = day.start + (event.clientX - left) / width * (day.end - day.start);
    const gap = (visit) => Math.abs(visit.start - at);
    this.swept = (own.length ? own : visits).reduce((a3, b3) => a3 && gap(a3) <= gap(b3) ? a3 : b3, void 0)?.key;
  }
  // ---- What is said ----
  cameraName(entity) {
    return camerasOf(this.config).find((camera) => camera.entity === entity)?.name?.trim() || entityName(this.hass, entity);
  }
  timelineName({ name, cameras }) {
    return name || this.cameraName(cameras[0].entity);
  }
  isAlone(visit) {
    const { data, empty } = this.day;
    return visit.kind === PERSON && !data.away.has(visit.camera) && empty.some(([from, to]) => visit.start >= from && visit.start < to);
  }
  dayName() {
    if (this.back < 2) return this.text(this.back ? "card.yesterday" : "card.today");
    return this.viewer.date(this.viewer.day(Date.now() / 1e3, this.back).start);
  }
  /** The icon of a visit's kind in its colour, needed only while there are several to tell apart. */
  sign({ kind: label }) {
    const kind = this.chosen().length > 1 ? this.kinds.find((kind2) => kind2.label === label) : void 0;
    return kind ? b2`<ha-icon class="sign" icon=${kind.icon} style="color: ${kind.color}"></ha-icon>` : A;
  }
  /** What a visit's picture is of, in words. */
  described(visit) {
    return [kindName(this.language(), visit.kind), this.cameraName(visit.camera), this.viewer.clock(visit.start)].join(", ");
  }
  // ---- The card ----
  render() {
    const { config, viewer } = this;
    if (!config || !viewer) return A;
    const height = this.layout === "grid" ? "100%" : `${sizeOf(config).height}px`;
    const stuck = !camerasOf(config).length || !this.day && !!this.fault;
    const has = (part) => shows(config, part) && !stuck;
    return b2`<ha-card style="height: ${height}">
            ${// An earlier day that can't be had has its arrows, or there would be no way back from it.
    this.renderHeader(has("days") || shows(config, "days") && this.back > 0)}
            <div class="stage">${this.renderStage()}</div>
            ${has("kinds") ? this.renderPills() : A} ${has("timelines") ? this.renderTimelines() : A}
        </ha-card>`;
  }
  renderHeader(days) {
    const config = this.config;
    const title = titleOf(config, this.text("common.title"));
    const icon = iconOf(config);
    if (!title && !icon && !days) return A;
    const arrow = (by, icon2, label, disabled) => b2`<button class="round" ?disabled=${disabled} aria-label=${label} title=${label} @click=${() => this.step(by)}>
                <ha-icon icon=${icon2}></ha-icon>
            </button>`;
    return b2`<div class="look-header">
            ${icon ? b2`<span class="look-disc"><ha-icon icon=${icon}></ha-icon></span>` : A}
            <span class="look-title" title=${title || A}>${title}</span>
            ${days ? b2`<div class="stepper">
                          ${arrow(-1, "mdi:chevron-left", this.text("card.earlier_day"), this.back >= (config.days ?? DAYS.usual) - 1)}
                          <span class="date">${this.dayName()}</span>
                          ${arrow(1, "mdi:chevron-right", this.text("card.later_day"), this.back === 0)}
                      </div>` : A}
        </div>`;
  }
  renderStage() {
    const { day, visits } = this;
    const cameras = camerasOf(this.config);
    if (!cameras.length) return problem("setup", this.text("common.no_cameras"));
    if (this.fault === "foreign")
      return problem("missing", this.text("common.not_frigate"), { ids: cameras.map(({ entity }) => entity) });
    if (!day) return this.fault ? problem("unavailable", this.text("common.unavailable")) : A;
    const enlarged = visits.find((visit) => visit.key === (this.swept ?? this.open));
    if (enlarged) return this.renderEnlarged(enlarged);
    if (visits.length) return this.renderMosaic();
    if (this.chosen().length) return nothingToShow("mdi:check", this.text("card.none"), { middle: true });
    return nothingToShow("mdi:eye-off-outline", this.text("card.nothing_chosen"), { middle: true });
  }
  renderEnlarged(visit) {
    const { visits } = this;
    const index = visits.indexOf(visit);
    const moves = visit.moves.map(({ person, home }) => this.text(home ? "card.came" : "card.left").replace("{name}", () => entityName(this.hass, person))).join(", ");
    const note = moves || (this.isAlone(visit) ? this.text("card.nobody_home") : "");
    const go = (to, place2, icon, label) => to ? b2`<button class="round over ${place2}" aria-label=${label} title=${label} @click=${() => this.open = to.key}>
                      <ha-icon icon=${icon}></ha-icon>
                  </button>` : A;
    const all = this.text("card.all_pictures");
    const place = `${this.viewer.clock(visit.start)} ${this.cameraName(visit.camera)}`;
    return b2`${this.picture(visit)}
            <div class="notes">
                <span class="plate" title=${place}>${this.sign(visit)}${place}</span>
                ${note ? b2`<span class="plate ${moves ? "quiet" : "alone"}" title=${note}>${note}</span>` : A}
            </div>
            ${this.swept ? A : b2`${go(visits[index + 1], "earlier", "mdi:chevron-left", this.text("card.earlier_picture"))}
                          ${go(visits[index - 1], "later", "mdi:chevron-right", this.text("card.later_picture"))}
                          <button class="round over corner" aria-label=${all} title=${all} @click=${() => this.open = void 0}>
                              <ha-icon icon="mdi:view-grid-outline"></ha-icon>
                          </button>`}`;
  }
  renderMosaic() {
    const { visits } = this;
    const most = mostPictures(this.config.picture_rows ?? PICTURE_ROWS.usual);
    const page = pageOf(visits, this.page, most).shown.length ? this.page : 0;
    const { shown, left } = pageOf(visits, page, most);
    const [columns, rows, wide = 1, high = 1] = GRID[shown.length + (left.length ? 1 : 0)];
    const named = new Set(visits.map((visit) => visit.camera)).size > 1;
    const more = this.text("card.more").replace("{count}", String(left.length));
    const newer = this.text("card.newer");
    return b2`<div
                class="mosaic"
                style="grid-template-columns: repeat(${columns}, minmax(0, 1fr)); grid-template-rows: repeat(${rows}, minmax(0, 1fr))"
            >
                ${shown.map(
      (visit, index) => b2`<button
                            class="tile ${visit.key === this.lit ? "lit" : ""}"
                            style=${index === 0 ? `grid-column: span ${wide}; grid-row: span ${high}` : A}
                            aria-label=${this.described(visit)}
                            title=${this.described(visit)}
                            @pointerenter=${() => this.lit = visit.key}
                            @pointerleave=${() => this.lit = void 0}
                            @click=${() => this.open = visit.key}
                        >
                            ${this.picture(visit)}
                            <span class="plate ${this.isAlone(visit) ? "alone" : ""}"
                                >${this.sign(visit)}${this.viewer.clock(visit.start)}${named ? b2`<span class="camera"> ${this.cameraName(visit.camera)}</span>` : A}</span
                            >
                        </button>`
    )}
                ${left.length ? b2`<button class="tile rest" aria-label=${more} title=${more} @click=${() => this.page = page + 1}>
                              ${this.picture(left[0])}<span class="count">+${left.length}</span>
                          </button>` : A}
            </div>
            ${page ? b2`<button class="round over corner" aria-label=${newer} title=${newer} @click=${() => this.page = page - 1}>
                          <ha-icon icon="mdi:chevron-left"></ha-icon>
                      </button>` : A}`;
  }
  renderPills() {
    return b2`<div class="look-pills look-side-scroll" role="group">
            ${this.offered().map((kind) => {
      const on = this.isOn(kind);
      return b2`<button
                    class="look-pill ${on ? "on" : ""}"
                    aria-pressed=${on ? "true" : "false"}
                    @click=${() => this.turn(kind)}
                >
                    <ha-icon icon=${kind.icon} style="color: ${kind.color}"></ha-icon>${kindName(this.language(), kind.label)}
                </button>`;
    })}
        </div>`;
  }
  renderTimelines() {
    const { day, visits, kinds } = this;
    const zone = this.viewer.zone;
    const timelines = timelinesOf(camerasOf(this.config));
    if (!timelines.length) return A;
    const { start, end } = day ?? this.viewer.day(Date.now() / 1e3, this.back);
    const current = this.swept ?? this.open ?? this.lit;
    const enlarged = visits.find(({ key }) => key === (this.swept ?? this.open));
    const elsewhere = ({ cameras }) => cameras.every(({ home }) => home === false);
    const share = (time) => (time - start) / (end - start) * 100;
    const hour = (hour2) => share(zone.at(zone.day(start * 1e3), hour2) / 1e3);
    const spans = (list, kind) => list?.map(([from, to]) => b2`<i class=${kind} style="left: ${share(from)}%; width: ${share(to) - share(from)}%"></i>`);
    const mark = ({ key, kind, start: start2 }) => b2`<i
                class="mark ${key === current ? "lit" : ""}"
                style="left: ${share(start2)}%; --kind: ${kinds.find(({ label }) => label === kind)?.color}"
            ></i>`;
    const legend = shows(this.config, "kinds") || this.chosen().length < 2 ? [] : this.chosen();
    return b2`<div class="timelines">
            <div
                class="tracks"
                tabindex="0"
                role="img"
                aria-label=${[this.text("card.timelines"), ...enlarged ? [this.described(enlarged)] : []].join(", ")}
                @pointerdown=${this.sweeping.move}
                @pointermove=${this.sweeping.move}
                @pointerup=${this.sweeping.up}
                @pointerleave=${this.sweeping.end}
                @pointercancel=${this.sweeping.end}
                @keydown=${this.sweeping.key}
            >
                ${timelines.map((timeline, index) => {
      const name = this.timelineName(timeline);
      const own = new Set(timeline.cameras.map(({ entity }) => entity));
      return b2`<span class="name" title=${name}>${name}</span>
                        <div class="track">
                            ${elsewhere(timeline) ? A : spans(day?.empty, "empty")}${spans(day?.outages[index], "down")}${visits.filter(({ camera }) => own.has(camera)).map(mark)}
                        </div>`;
    })}
                <div class="axis">
                    ${[0, 6, 12, 18, 24].map((at) => b2`<span style="left: ${hour(at)}%">${this.viewer.hour(at)}</span>`)}
                </div>
            </div>
            <div class="key look-side-scroll">
                ${legend.map(
      ({ label, icon, color }) => b2`<span><ha-icon icon=${icon} style="color: ${color}"></ha-icon>${kindName(this.language(), label)}</span>`
    )}
                ${this.config.people?.length && !timelines.every(elsewhere) ? b2`<span class="empty">${this.text("card.nobody_home")}</span>` : A}
                <span class="down">${this.text("card.offline")}</span>
            </div>
        </div>`;
  }
};
CameraDayCard.styles = [
  lookHeader,
  lookPills,
  lookMessage,
  sideScrollStyles,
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
                transition: none;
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
            .tile:focus-visible,
            .tracks:focus-visible {
                outline: 2px solid var(--primary-color);
                outline-offset: -2px;
            }

            .round:focus-visible {
                outline-offset: 1px;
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

            /* Drawn towards the text's colour, as the default theme's orange can't be read on white */
            .plate.alone {
                color: color-mix(in srgb, var(--warning-color, #ffa600) 65%, var(--primary-text-color));
            }

            .notes {
                position: absolute;
                inset: auto 6px 6px;
                display: flex;
                justify-content: space-between;
                gap: 6px;
            }

            /* Cut only when it would leave the note beside it too little room */
            .notes .plate:first-child:not(:last-child) {
                flex: none;
                box-sizing: border-box;
                max-width: 65%;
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

            /* A name cut to its first letters tells nothing, and the timelines tell the place too */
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

            /* A pill's height, so the pictures don't jump when the pills come with the first answer */
            .look-pills {
                min-height: 26px;
            }

            /* The icon says which kind a colour is, on the pills, the pictures and in the legend */
            .look-pill ha-icon,
            .sign,
            .key ha-icon {
                display: inline-flex;
                line-height: 0;
                vertical-align: middle;
                --mdc-icon-size: 15px;
                margin-inline-end: 5px;
            }

            .look-pill ha-icon {
                margin-top: -2px;
            }

            .sign {
                --mdc-icon-size: 13px;
                margin-top: -2px;
                margin-inline-end: 3px;
            }

            /* Inside, as the row cuts off what is outside it */
            .look-pill:focus-visible {
                outline-offset: -2px;
            }

            .timelines {
                display: flex;
                flex-direction: column;
                gap: 3px;
                font-size: 12px;
                line-height: 14px;
                color: var(--secondary-text-color);
            }

            .tracks {
                display: grid;
                grid-template-columns: fit-content(80px) minmax(0, 1fr);
                align-items: center;
                gap: 3px 8px;
                /* Room for the focus ring, which would cover the names */
                margin: -2px;
                padding: 2px;
                border-radius: 4px;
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
                background: var(--kind);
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
                white-space: nowrap;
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
                gap: 14px;
                font-size: 11px;
                white-space: nowrap;
            }

            .key ha-icon {
                --mdc-icon-size: 13px;
                margin-top: -2px;
                margin-inline-end: 4px;
            }

            .key .empty::before,
            .key .down::before {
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
                    background: color-mix(in srgb, var(--secondary-text-color) 24%, var(--card-background-color, #fff));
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
], CameraDayCard.prototype, "turned", 2);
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
], CameraDayCard.prototype, "labels", 2);
__decorateClass([
  r5()
], CameraDayCard.prototype, "fault", 2);
__decorateClass([
  r5()
], CameraDayCard.prototype, "signed", 2);
__decorateClass([
  r5()
], CameraDayCard.prototype, "broken", 2);
if (!customElements.get("camera-day-card")) {
  customElements.define("camera-day-card", CameraDayCard);
  const registry = window;
  registry.customCards = registry.customCards ?? [];
  registry.customCards.push({
    type: "camera-day-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/camera-day-card",
    preview: true
  });
  console.info(
    `%c CAMERA-DAY-CARD %c ${"1.0.0"} `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray"
  );
}
export {
  CameraDayCard,
  stubConfig
};
