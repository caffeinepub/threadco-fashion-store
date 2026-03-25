import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";
import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Type
  public type UserProfile = {
    name : Text;
    email : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Product and Order Types
  type Product = {
    id : Nat;
    name : Text;
    category : Text;
    price : Nat;
    description : Text;
    fabric : Text;
    fit : Text;
    careInstructions : Text;
    sizes : [Text];
    stock : Nat;
  };

  type OrderItem = {
    productId : Nat;
    quantity : Nat;
    price : Nat;
  };

  type Order = {
    id : Nat;
    customerName : Text;
    customerEmail : Text;
    items : [OrderItem];
    totalAmount : Nat;
    status : Text;
    timestamp : Int;
    owner : Principal;
  };

  let products = Map.empty<Nat, Product>();
  let orderStore = Map.empty<Nat, Order>();

  // PUBLIC ENDPOINTS - No authentication required (guests can access)
  public query ({ caller }) func getProducts() : async [Product] {
    products.values().toArray();
  };

  public query ({ caller }) func getProduct(id : Nat) : async Product {
    switch (products.get(id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };
  };

  // USER ENDPOINTS - Require authenticated user
  public shared ({ caller }) func createOrder(customerName : Text, customerEmail : Text, itemsInput : [OrderItem]) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create orders");
    };

    let orderId = orderStore.size() + 1;
    let totalAmount = itemsInput.foldLeft(0, func(acc, item) { acc + (item.price * item.quantity) });

    let items = itemsInput.map(
      func(item) {
        {
          productId = item.productId;
          quantity = item.quantity;
          price = item.price;
        };
      }
    );

    let order : Order = {
      id = orderId;
      customerName;
      customerEmail;
      items;
      totalAmount;
      status = "pending";
      timestamp = Int.fromNat(2_314_711_360);
      owner = caller;
    };

    orderStore.add(orderId, order);

    // Update stock for each item in the order
    items.forEach(
      func(item) {
        let product = switch (products.get(item.productId)) {
          case (null) { Runtime.trap("Product not found") };
          case (?p) { p };
        };
        if (product.stock < item.quantity) {
          Runtime.trap("Insufficient stock for product: " # product.name);
        };
        products.add(
          item.productId,
          {
            id = product.id;
            name = product.name;
            category = product.category;
            price = product.price;
            description = product.description;
            fabric = product.fabric;
            fit = product.fit;
            careInstructions = product.careInstructions;
            sizes = product.sizes;
            stock = product.stock - item.quantity;
          },
        );
      }
    );

    orderId;
  };

  public query ({ caller }) func getOrder(id : Nat) : async Order {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    let order = switch (orderStore.get(id)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) { order };
    };

    // Users can only view their own orders, admins can view all
    if (caller != order.owner and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own orders");
    };

    order;
  };

  // ADMIN ENDPOINTS - Require admin privileges
  public shared ({ caller }) func updateStockOnOrderFailed(orderId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update stock");
    };

    let order = switch (orderStore.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) { order };
    };

    order.items.forEach(
      func(item) {
        let product = switch (products.get(item.productId)) {
          case (null) { Runtime.trap("Product not found") };
          case (?p) { p };
        };
        products.add(
          item.productId,
          {
            id = product.id;
            name = product.name;
            category = product.category;
            price = product.price;
            description = product.description;
            fabric = product.fabric;
            fit = product.fit;
            careInstructions = product.careInstructions;
            sizes = product.sizes;
            stock = product.stock + item.quantity;
          },
        );
      }
    );
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Nat, newStatus : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };

    let order = switch (orderStore.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) { order };
    };
    orderStore.add(
      orderId,
      {
        id = order.id;
        customerName = order.customerName;
        customerEmail = order.customerEmail;
        items = order.items;
        totalAmount = order.totalAmount;
        status = newStatus;
        timestamp = order.timestamp;
        owner = order.owner;
      },
    );
  };

  public shared ({ caller }) func init() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can initialize products");
    };

    for (product in productData.values()) {
      products.add(product.id, product);
    };
  };

  let productData = [
    {
      id = 1;
      name = "Casual Cotton T-Shirt";
      category = "Tops & T-Shirts";
      price = 549;
      description = "A comfortable cotton t-shirt perfect for daily wear. Available in multiple colors.";
      fabric = "100% Cotton";
      fit = "Regular Fit";
      careInstructions = "Machine wash cold, do not bleach, tumble dry low";
      sizes = ["S", "M", "L", "XL"];
      stock = 100;
    },
    {
      id = 2;
      name = "Slim Fit Polo";
      category = "Tops & T-Shirts";
      price = 899;
      description = "Classic slim-fit polo shirt with contrasting collar and sleeve tips. Breathable knit fabric.";
      fabric = "Cotton Blend";
      fit = "Slim Fit";
      careInstructions = "Wash with similar colors, iron at low temperature";
      sizes = ["S", "M", "L", "XL", "XXL"];
      stock = 75;
    },
    {
      id = 3;
      name = "Printed Graphic Tee";
      category = "Tops & T-Shirts";
      price = 699;
      description = "High quality printed graphic tee in cool designs. Soft and lightweight material.";
      fabric = "100% Organic Cotton";
      fit = "Classic Fit";
      careInstructions = "Wash inside out, mild detergent, do not iron print";
      sizes = ["S", "M", "L", "XL"];
      stock = 120;
    },
    {
      id = 4;
      name = "Long Sleeve Henley";
      category = "Tops & T-Shirts";
      price = 799;
      description = "Versatile long sleeve henley shirt with button placket. Comfortable for layering.";
      fabric = "Blended Cotton";
      fit = "Regular Fit";
      careInstructions = "Gentle cycle, reshape while damp";
      sizes = ["M", "L", "XL"];
      stock = 65;
    },
    {
      id = 5;
      name = "Oversized T-Shirt";
      category = "Tops & T-Shirts";
      price = 599;
      description = "Trendy oversized fit for a relaxed and fashionable look. Lightweight summer fabric.";
      fabric = "Cotton Viscose Blend";
      fit = "Oversized Fit";
      careInstructions = "Delicate wash, dry flat";
      sizes = ["S", "M", "L", "XL"];
      stock = 90;
    },
    {
      id = 6;
      name = "Ribbed Tank Top";
      category = "Tops & T-Shirts";
      price = 499;
      description = "Classic ribbed tank top, ideal for layering or wearing alone. Stretchy and comfortable.";
      fabric = "Cotton Spandex";
      fit = "Fitted";
      careInstructions = "Wash warm, gentle tumble dry";
      sizes = ["S", "M", "L"];
      stock = 110;
    },
    {
      id = 7;
      name = "Muscle Fit Tee";
      category = "Tops & T-Shirts";
      price = 899;
      description = "Tailored muscle fit tee to accentuate athletic builds. Moisture-wicking fabric.";
      fabric = "Polyester Cotton Blend";
      fit = "Muscle Fit";
      careInstructions = "Cool wash, do not tumble dry";
      sizes = ["M", "L", "XL", "XXL"];
      stock = 80;
    },
    {
      id = 8;
      name = "Cropped Boxy T-Shirt";
      category = "Tops & T-Shirts";
      price = 749;
      description = "Handcrafted oversized open box with wooden heart and personalized name";
      fabric = "Digital Download";
      fit = "Width: 22 inches, Height: 66.4 inches";
      careInstructions = "100% Raw unfiltered product";
      sizes = ["S-M", "L-XL"];
      stock = 70;
    },
  ];

  // STRIPE INTEGRATION
  var configuration : ?Stripe.StripeConfiguration = null;

  public query ({ caller }) func isStripeConfigured() : async Bool {
    configuration != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can configure Stripe");
    };
    if (configuration != null) {
      Runtime.trap("Stripe configuration already set");
    };
    configuration := ?config;
  };

  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (configuration) {
      case (null) { Runtime.trap("Stripe not configured yet") };
      case (?config) { config };
    };
  };

  public query ({ caller }) func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create checkout sessions");
    };
    await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);
  };

  public shared ({ caller }) func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check session status");
    };
    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };
};
