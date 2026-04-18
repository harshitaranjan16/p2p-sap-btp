sap.ui.define([
    "./BaseController",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/Dialog", "sap/m/Button", "sap/m/Label", "sap/m/Input",
    "sap/m/ComboBox", "sap/ui/core/Item", "sap/m/VBox"
], function (Base, Filter, FilterOperator, Dialog, Button, Label, Input, ComboBox, Item, VBox) {
    "use strict";

    return Base.extend("p2p.app.controller.PRList", {

        formatter: {
            statusState: function (s) {
                switch (s) {
                    case "Approved": case "Converted": return "Success";
                    case "Rejected": return "Error";
                    case "Submitted": return "Warning";
                    default: return "None";
                }
            }
        },

        onOpen: function (oEvt) {
            const oCtx = (oEvt.getSource().getBindingContext && oEvt.getSource().getBindingContext())
                      || oEvt.getParameter("listItem").getBindingContext();
            const sId = oCtx.getObject().ID;
            this.navTo("prDetail", { id: sId });
        },

        onSearch: function (oEvt) {
            const q = oEvt.getParameter("newValue");
            const oBinding = this.byId("tbl").getBinding("items");
            if (!q) { oBinding.filter([]); return; }
            oBinding.filter(new Filter({
                filters: [
                    new Filter("prNumber",     FilterOperator.Contains, q),
                    new Filter("materialName", FilterOperator.Contains, q),
                    new Filter("vendorName",   FilterOperator.Contains, q)
                ], and: false
            }));
        },

        onCreate: function () {
            const oModel = this.getOwnerComponent().getModel();
            const oDialog = new Dialog({
                title: "Create Purchase Requisition",
                contentWidth: "28rem",
                content: [
                    new VBox({ items: [
                        new Label({ text: "Material Name", required: true }),
                        new Input("crMat", { placeholder: "e.g. Lithium-Ion Cell 18650" }),
                        new Label({ text: "Quantity", required: true }),
                        new Input("crQty", { type: "Number", value: "1" }),
                        new Label({ text: "Vendor Name" }),
                        new Input("crVen", { placeholder: "e.g. Acme Supplies Ltd." }),
                        new Label({ text: "Requested By" }),
                        new Input("crReq", { placeholder: "Your name" }),
                        new Label({ text: "Needed By (YYYY-MM-DD)" }),
                        new Input("crDate", { placeholder: "2026-05-01" }),
                        new Label({ text: "Remarks" }),
                        new Input("crRem")
                    ]}).addStyleClass("sapUiSmallMargin")
                ],
                beginButton: new Button({
                    text: "Create", type: "Emphasized",
                    press: () => {
                        const payload = {
                            materialName: sap.ui.getCore().byId("crMat").getValue(),
                            quantity:     parseInt(sap.ui.getCore().byId("crQty").getValue() || "0", 10),
                            vendorName:   sap.ui.getCore().byId("crVen").getValue(),
                            requestedBy:  sap.ui.getCore().byId("crReq").getValue(),
                            neededBy:     sap.ui.getCore().byId("crDate").getValue() || null,
                            remarks:      sap.ui.getCore().byId("crRem").getValue(),
                            status:       "Draft"
                        };
                        if (!payload.materialName || !payload.quantity) {
                            this.error("Material name and quantity are required"); return;
                        }
                        const oList = oModel.bindList("/PurchaseRequisitions");
                        oList.create(payload).created().then(() => {
                            this.toast("PR created");
                            this.byId("tbl").getBinding("items").refresh();
                        }).catch(err => this.error(err.message || "Create failed"));
                        oDialog.close();
                    }
                }),
                endButton: new Button({ text: "Cancel", press: () => oDialog.close() }),
                afterClose: () => oDialog.destroy()
            });
            this.getView().addDependent(oDialog);
            oDialog.open();
        }
    });
});
